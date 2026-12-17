import {
  AlgorithmId,
  ConflictGraph,
  DsaturCandidate,
  DsaturTraceStep,
  ExamRoom,
  GraphEdge,
  GraphNode,
  GraphTraceStep,
  InvigilatorTraceStep,
  QualityReport,
  RoomAllocation,
  RoomTraceStep,
  ScheduledExam,
  SchedulerConfig,
  SchedulerResult,
  SeatingTraceStep,
  SeatAssignment,
  StudentEnrollment,
  Teacher,
  TeacherAssignment,
} from '../types/scheduler';

export interface AlgorithmMeta {
  id: AlgorithmId;
  name: string;
  shortName: string;
  complexity: string;
  purpose: string;
  pseudocode: string[];
}

export const ALGORITHM_META: Record<AlgorithmId, AlgorithmMeta> = {
  graph: {
    id: 'graph',
    name: '01. Conflict Graph Construction',
    shortName: 'Conflict Graph',
    complexity: 'O(N · k²) time · O(V + E) space',
    purpose:
      'Models subjects as vertices and adds weighted undirected edges whenever one or more students are enrolled in both subjects.',
    pseudocode: [
      'procedure BUILD_CONFLICT_GRAPH(enrollments):',
      '  V ← ∅, E ← ∅, weight ← {}',
      '  for each student (id, subjects) in enrollments:',
      '    for each subj in subjects: add vertex subj to V',
      '    for each unordered pair (u, v) in subjects:',
      '      if edge (u, v) ∉ E: add (u, v) to E with weight 0',
      '      weight(u, v) ← weight(u, v) + 1',
      '  density ← 2|E| / (|V| · (|V| - 1))',
      '  return G = (V, E, weight)',
    ],
  },
  dsatur: {
    id: 'dsatur',
    name: '02. DSATUR Graph Coloring',
    shortName: 'DSATUR Timetable',
    complexity: 'O(V² + E) time · O(V) space',
    purpose:
      'Iteratively selects the uncolored subject with highest saturation degree (distinct neighbor colors), breaking ties by vertex degree, and assigns the smallest valid slot color.',
    pseudocode: [
      'procedure DSATUR_SCHEDULE(G, minGap):',
      '  color[v] ← NULL, sat[v] ← 0 for all v ∈ V',
      '  while uncolored vertices remain:',
      '    u ← argmax over uncolored v of (sat[v], deg(v), enroll[v])',
      '    forbidden ← { color[w] : w ∈ N(u) and color[w] ≠ NULL }',
      '    gapBlocked ← { c : ∃w ∈ N(u), |c - color[w]| ≤ minGap }',
      '    c ← smallest color ≥ 0 not in (forbidden ∪ gapBlocked)',
      '    color[u] ← c',
      '    update sat[w] for each uncolored neighbor w ∈ N(u)',
      '  return color',
    ],
  },
  rooms: {
    id: 'rooms',
    name: '03. Room Allocation (First-Fit Decreasing)',
    shortName: 'FFD Rooms',
    complexity: 'O(V log V + V · R) time',
    purpose:
      'Sorts scheduled examinations in descending order of student enrollment and assigns the first free room in that slot with sufficient seating capacity.',
    pseudocode: [
      'procedure ALLOCATE_ROOMS_FFD(exams, rooms):',
      '  sort exams descending by studentCount',
      '  sort rooms ascending by capacity  // minimize wasted seats',
      '  occupied[slot] ← ∅',
      '  for each exam in exams:',
      '    room ← first r in rooms where r ∉ occupied[exam.slot]',
      '           and r.capacity ≥ exam.studentCount',
      '    if room found: mark room ∈ occupied[exam.slot]; assign(exam, room)',
      '    else: flag capacity overflow or assign largest free room',
      '  return roomAllocations',
    ],
  },
  invigilators: {
    id: 'invigilators',
    name: '04. Invigilator Allocation (Minimum Load Next)',
    shortName: 'Greedy Invigilators',
    complexity: 'O(S · T log T) time',
    purpose:
      'Balances invigilation duties fairly by assigning each examination room to the available teacher with the lowest current duty count below their maximum limit.',
    pseudocode: [
      'procedure ASSIGN_INVIGILATORS(sessions, teachers):',
      '  duties[t] ← 0 for all t ∈ teachers',
      '  for each session (slot, room, subject) in sessions:',
      '    eligible ← { t : duties[t] < t.maxDuties ∧ t not busy in slot }',
      '    if eligible = ∅: mark session UNFILLED; continue',
      '    t* ← argmin_{t ∈ eligible} duties[t]',
      '    assign t* to session; duties[t*] ← duties[t*] + 1',
      '    mark t* busy in slot',
      '  return teacherAssignments',
    ],
  },
  seating: {
    id: 'seating',
    name: '05. Seating Arrangement (Sequential Allocation)',
    shortName: 'Bench Seating',
    complexity: 'O(∑ students_in_exam) time',
    purpose:
      'Maps enrolled students sequentially left-to-right and top-to-bottom onto room benches and seats while tracking empty seats and overflows.',
    pseudocode: [
      'procedure ALLOCATE_SEATING(exam, room, students):',
      '  bench ← 1, seat ← 1',
      '  for each student in sort(students):',
      '    if bench > room.benches or placed ≥ room.capacity:',
      '      add student to overflowStudents; continue',
      '    assign student → (room, bench, seat)',
      '    seat ← seat + 1',
      '    if seat > room.seatsPerBench: seat ← 1; bench ← bench + 1',
      '  return seatingPlan',
    ],
  },
};

export function formatSlotLabel(slotIndex: number, config: SchedulerConfig): {
  day: number;
  slotInDay: number;
  slotLabel: string;
} {
  const slotsPerDay = Math.max(1, config.slotsPerDay);
  const day = Math.floor(slotIndex / slotsPerDay) + 1;
  const slotInDay = (slotIndex % slotsPerDay) + 1;
  const defaultNames = ['Morning', 'Afternoon', 'Evening', 'Late'];
  const slotName =
    config.slotNames[slotInDay - 1] ?? defaultNames[slotInDay - 1] ?? `Slot ${slotInDay}`;
  return {
    day,
    slotInDay,
    slotLabel: `Day ${day} · ${slotName}`,
  };
}

function computeCircularLayout(subjectIds: string[]): Record<string, { x: number; y: number }> {
  const coords: Record<string, { x: number; y: number }> = {};
  const n = subjectIds.length;
  const cx = 320;
  const cy = 205;
  const radius = n <= 4 ? 125 : n <= 8 ? 148 : 162;

  subjectIds.forEach((id, idx) => {
    const angle = (2 * Math.PI * idx) / Math.max(1, n) - Math.PI / 2;
    coords[id] = {
      x: Math.round(cx + radius * Math.cos(angle)),
      y: Math.round(cy + radius * Math.sin(angle)),
    };
  });

  return coords;
}

export function runSchedulerPipeline(
  students: StudentEnrollment[],
  rooms: ExamRoom[],
  teachers: Teacher[],
  config: SchedulerConfig
): SchedulerResult {
  // 1. Build subject -> sorted unique studentIds map
  const subjectMapSets = new Map<string, Set<string>>();
  for (const s of students) {
    for (const rawSubj of s.subjects) {
      const subj = rawSubj.trim().toUpperCase();
      if (!subj) continue;
      if (!subjectMapSets.has(subj)) subjectMapSets.set(subj, new Set());
      subjectMapSets.get(subj)!.add(s.studentId);
    }
  }

  const allSubjects = Array.from(subjectMapSets.keys()).sort();
  const subjectMap: Record<string, string[]> = {};
  for (const subj of allSubjects) {
    subjectMap[subj] = Array.from(subjectMapSets.get(subj)!).sort();
  }

  const coords = computeCircularLayout(allSubjects);

  // =========================================================================
  // STAGE 1: Conflict Graph Construction + Step-by-Step Trace
  // =========================================================================
  const adjacency: Record<string, Record<string, number>> = {};
  const edgeSharedStudents: Record<string, Set<string>> = {};
  const enrollmentCounts: Record<string, number> = {};
  const seenSubjects = new Set<string>();

  const graphTrace: GraphTraceStep[] = [];

  const snapshotNodes = (activeSubjects: Set<string>): GraphNode[] => {
    return Array.from(activeSubjects)
      .sort()
      .map((id) => ({
        id,
        enrollment: enrollmentCounts[id] ?? 0,
        degree: Object.keys(adjacency[id] ?? {}).length,
        x: coords[id]?.x ?? 320,
        y: coords[id]?.y ?? 205,
      }));
  };

  const snapshotEdges = (): GraphEdge[] => {
    return Object.entries(edgeSharedStudents)
      .map(([key, set]) => {
        const [source, target] = key.split('||');
        return {
          source,
          target,
          weight: set.size,
          sharedStudents: Array.from(set).sort(),
        };
      })
      .sort((a, b) => b.weight - a.weight || a.source.localeCompare(b.source));
  };

  graphTrace.push({
    stepIndex: 0,
    title: 'Initialize Empty Conflict Graph',
    description: 'Start with empty vertex set V = ∅ and empty edge set E = ∅.',
    activeLines: [1, 2],
    currentStudentId: null,
    highlightedSubjects: [],
    highlightedEdges: [],
    nodesSnapshot: [],
    edgesSnapshot: [],
    metrics: { vertices: 0, edges: 0, density: 0 },
  });

  // Trace students individually up to 45 students; if more, trace first 35 individually then batch remainder
  const traceIndividualLimit = students.length <= 45 ? students.length : 35;

  students.forEach((student, idx) => {
    const cleanSubjs = Array.from(
      new Set(student.subjects.map((s) => s.trim().toUpperCase()).filter(Boolean))
    ).sort();

    for (const subj of cleanSubjs) {
      seenSubjects.add(subj);
      enrollmentCounts[subj] = (enrollmentCounts[subj] ?? 0) + 1;
      if (!adjacency[subj]) adjacency[subj] = {};
    }

    const touchedEdges: Array<{ source: string; target: string }> = [];
    for (let i = 0; i < cleanSubjs.length; i++) {
      for (let j = i + 1; j < cleanSubjs.length; j++) {
        const u = cleanSubjs[i];
        const v = cleanSubjs[j];
        const [a, b] = u < v ? [u, v] : [v, u];
        const key = `${a}||${b}`;
        if (!edgeSharedStudents[key]) {
          edgeSharedStudents[key] = new Set();
        }
        edgeSharedStudents[key].add(student.studentId);
        adjacency[a][b] = edgeSharedStudents[key].size;
        adjacency[b][a] = edgeSharedStudents[key].size;
        touchedEdges.push({ source: a, target: b });
      }
    }

    if (idx < traceIndividualLimit || idx === students.length - 1) {
      const nodesSnap = snapshotNodes(seenSubjects);
      const edgesSnap = snapshotEdges();
      const V = nodesSnap.length;
      const E = edgesSnap.length;
      const density = V > 1 ? (2 * E) / (V * (V - 1)) : 0;

      const isBatchTail = idx === students.length - 1 && idx >= traceIndividualLimit;
      graphTrace.push({
        stepIndex: graphTrace.length,
        title: isBatchTail
          ? `Processed Remaining Students (through ${student.studentId})`
          : `Process Student ${student.studentId}`,
        description:
          touchedEdges.length > 0
            ? `${student.studentId} takes [${cleanSubjs.join(', ')}]. Added/incremented ${touchedEdges.length} conflict edge(s).`
            : `${student.studentId} takes [${cleanSubjs.join(', ')}] (single subject, no new conflict edges).`,
        activeLines: [3, 4, 5, 6, 7],
        currentStudentId: student.studentId,
        highlightedSubjects: cleanSubjs,
        highlightedEdges: touchedEdges,
        nodesSnapshot: nodesSnap,
        edgesSnapshot: edgesSnap,
        metrics: { vertices: V, edges: E, density },
      });
    }
  });

  const finalNodes = snapshotNodes(seenSubjects);
  const finalEdges = snapshotEdges();
  const V = finalNodes.length;
  const E = finalEdges.length;
  const density = V > 1 ? (2 * E) / (V * (V - 1)) : 0;

  graphTrace.push({
    stepIndex: graphTrace.length,
    title: 'Conflict Graph Complete',
    description: `Built undirected conflict graph with |V| = ${V} subjects, |E| = ${E} conflict pairs, and density ${(density * 100).toFixed(1)}%.`,
    activeLines: [8, 9],
    currentStudentId: null,
    highlightedSubjects: [],
    highlightedEdges: [],
    nodesSnapshot: finalNodes,
    edgesSnapshot: finalEdges,
    metrics: { vertices: V, edges: E, density },
  });

  const conflictGraph: ConflictGraph = {
    nodes: finalNodes,
    edges: finalEdges,
    adjacency,
    vertexCount: V,
    edgeCount: E,
    density,
  };

  // =========================================================================
  // STAGE 2: DSATUR Graph Coloring + Step-by-Step Trace
  // =========================================================================
  const nodeColors: Record<string, number> = {};
  const nodeSaturations: Record<string, number> = {};
  const nodeDegrees: Record<string, number> = {};

  for (const node of finalNodes) {
    nodeSaturations[node.id] = 0;
    nodeDegrees[node.id] = node.degree;
  }

  const dsaturTrace: DsaturTraceStep[] = [];
  dsaturTrace.push({
    stepIndex: 0,
    title: 'Initialize DSATUR Coloring',
    description: `All ${V} subjects start uncolored with saturation degree 0. Minimum study gap = ${
      config.enforceStudyGap ? `${config.minStudyGap} slot(s)` : 'disabled'
    }.`,
    activeLines: [1, 2],
    selectedNode: null,
    candidates: finalNodes
      .map((n) => ({
        id: n.id,
        saturation: 0,
        degree: n.degree,
        enrollment: n.enrollment,
      }))
      .sort((a, b) => b.degree - a.degree || b.enrollment - a.enrollment || a.id.localeCompare(b.id)),
    forbiddenColors: [],
    gapBlockedColors: [],
    assignedColor: null,
    assignedSlotLabel: null,
    nodeColors: {},
    nodeSaturations: { ...nodeSaturations },
  });

  const uncolored = new Set(allSubjects);
  while (uncolored.size > 0) {
    const candidates: DsaturCandidate[] = Array.from(uncolored)
      .map((id) => ({
        id,
        saturation: nodeSaturations[id] ?? 0,
        degree: nodeDegrees[id] ?? 0,
        enrollment: subjectMap[id]?.length ?? 0,
      }))
      .sort(
        (a, b) =>
          b.saturation - a.saturation ||
          b.degree - a.degree ||
          b.enrollment - a.enrollment ||
          a.id.localeCompare(b.id)
      );

    const chosen = candidates[0];
    const neighbors = Object.keys(adjacency[chosen.id] ?? {});

    const forbiddenSet = new Set<number>();
    const gapBlockedSet = new Set<number>();

    for (const nbr of neighbors) {
      if (nodeColors[nbr] !== undefined) {
        const nbrColor = nodeColors[nbr];
        forbiddenSet.add(nbrColor);
        if (config.enforceStudyGap && config.minStudyGap > 0) {
          for (let d = 1; d <= config.minStudyGap; d++) {
            if (nbrColor - d >= 0) gapBlockedSet.add(nbrColor - d);
            gapBlockedSet.add(nbrColor + d);
          }
        }
      }
    }

    const totalConfiguredSlots = Math.max(1, config.examDays * config.slotsPerDay);
    let color = 0;

    // Try finding a color within configured slots honoring both forbidden & gapBlocked
    let foundWithGap = false;
    for (let c = 0; c < totalConfiguredSlots; c++) {
      if (!forbiddenSet.has(c) && !gapBlockedSet.has(c)) {
        color = c;
        foundWithGap = true;
        break;
      }
    }

    // If not found inside configured slots with gap constraint:
    if (!foundWithGap) {
      if (config.enforceStudyGap && config.minStudyGap > 0) {
        // First check if relaxing gap constraint fits within configured slots, or extend slots
        let fallbackC = 0;
        while (forbiddenSet.has(fallbackC)) fallbackC++;
        color = fallbackC;
      } else {
        let fallbackC = 0;
        while (forbiddenSet.has(fallbackC)) fallbackC++;
        color = fallbackC;
      }
    }

    nodeColors[chosen.id] = color;
    uncolored.delete(chosen.id);

    // Update saturation degree of uncolored neighbors
    for (const nbr of neighbors) {
      if (uncolored.has(nbr)) {
        const nbrNeighbors = Object.keys(adjacency[nbr] ?? {});
        const distinctColors = new Set<number>();
        for (const nn of nbrNeighbors) {
          if (nodeColors[nn] !== undefined) {
            distinctColors.add(nodeColors[nn]);
          }
        }
        nodeSaturations[nbr] = distinctColors.size;
      }
    }

    const slotInfo = formatSlotLabel(color, config);
    const forbiddenArr = Array.from(forbiddenSet).sort((a, b) => a - b);
    const gapOnlyArr = Array.from(gapBlockedSet)
      .filter((c) => !forbiddenSet.has(c))
      .sort((a, b) => a - b);

    dsaturTrace.push({
      stepIndex: dsaturTrace.length,
      title: `Color ${chosen.id} → Slot ${color} (${slotInfo.slotLabel})`,
      description: `Selected ${chosen.id} (sat=${chosen.saturation}, deg=${chosen.degree}). Neighbor colors forbidden: {${
        forbiddenArr.length ? forbiddenArr.join(', ') : '∅'
      }}${
        gapOnlyArr.length ? `; gap-blocked: {${gapOnlyArr.join(', ')}}` : ''
      }. Assigned smallest valid color ${color}.`,
      activeLines: [3, 4, 5, 6, 7, 8, 9],
      selectedNode: chosen.id,
      candidates,
      forbiddenColors: forbiddenArr,
      gapBlockedColors: gapOnlyArr,
      assignedColor: color,
      assignedSlotLabel: slotInfo.slotLabel,
      nodeColors: { ...nodeColors },
      nodeSaturations: { ...nodeSaturations },
    });
  }

  const maxColorUsed = Object.values(nodeColors).reduce((m, c) => Math.max(m, c), -1);
  const totalSlotsUsed = V > 0 ? maxColorUsed + 1 : 0;
  const availableSlots = config.examDays * config.slotsPerDay;

  dsaturTrace.push({
    stepIndex: dsaturTrace.length,
    title: 'DSATUR Timetable Complete',
    description: `All ${V} subjects colored conflict-free using ${totalSlotsUsed} slot(s) (configured budget: ${availableSlots}).`,
    activeLines: [10],
    selectedNode: null,
    candidates: [],
    forbiddenColors: [],
    gapBlockedColors: [],
    assignedColor: null,
    assignedSlotLabel: null,
    nodeColors: { ...nodeColors },
    nodeSaturations: { ...nodeSaturations },
  });

  // =========================================================================
  // STAGE 3: Room Allocation — First-Fit Decreasing (FFD)
  // =========================================================================
  const examsSortedBySize = allSubjects
    .map((subject) => {
      const slotIndex = nodeColors[subject] ?? 0;
      const slotInfo = formatSlotLabel(slotIndex, config);
      return {
        subject,
        slotIndex,
        ...slotInfo,
        studentCount: subjectMap[subject]?.length ?? 0,
      };
    })
    .sort(
      (a, b) =>
        b.studentCount - a.studentCount ||
        a.slotIndex - b.slotIndex ||
        a.subject.localeCompare(b.subject)
    );

  // Sort rooms ascending by capacity so FFD picks the smallest room that fits (best utilization)
  const roomsSorted = [...rooms].sort(
    (a, b) => a.capacity - b.capacity || a.name.localeCompare(b.name)
  );

  const occupiedRoomsBySlot: Record<number, Set<string>> = {};
  const roomAllocations: RoomAllocation[] = [];
  const roomTrace: RoomTraceStep[] = [];

  const buildQueueSnapshot = () =>
    examsSortedBySize.map((e) => {
      const found = roomAllocations.find((a) => a.subject === e.subject);
      return {
        subject: e.subject,
        studentCount: e.studentCount,
        slotLabel: e.slotLabel,
        assignedRoom: found ? found.roomName ?? 'OVERFLOW' : null,
      };
    });

  roomTrace.push({
    stepIndex: 0,
    title: 'Sort Exams & Prepare Rooms',
    description: `Sorted ${examsSortedBySize.length} exam(s) descending by student strength and ${roomsSorted.length} room(s) ascending by capacity.`,
    activeLines: [1, 2, 3, 4],
    sortedQueue: buildQueueSnapshot(),
    currentSubject: null,
    currentSlotIndex: null,
    currentStudentCount: 0,
    evaluatedRooms: roomsSorted.map((r) => ({
      roomName: r.name,
      capacity: r.capacity,
      occupiedInSlot: false,
      fitsCapacity: true,
      selected: false,
    })),
    chosenRoom: null,
    allocationsSoFar: [],
  });

  for (const exam of examsSortedBySize) {
    if (!occupiedRoomsBySlot[exam.slotIndex]) {
      occupiedRoomsBySlot[exam.slotIndex] = new Set();
    }
    const occupied = occupiedRoomsBySlot[exam.slotIndex];

    let chosen: ExamRoom | null = null;
    for (const r of roomsSorted) {
      if (!occupied.has(r.name) && r.capacity >= exam.studentCount) {
        chosen = r;
        break;
      }
    }

    // If no room satisfies capacity, pick largest unoccupied room as fallback (flagged overflow)
    let isOverflow = false;
    if (!chosen) {
      isOverflow = true;
      const freeDesc = [...roomsSorted].reverse().filter((r) => !occupied.has(r.name));
      chosen = freeDesc[0] ?? null;
    }

    if (chosen) {
      occupied.add(chosen.name);
    }

    const cap = chosen?.capacity ?? 0;
    const utilization = cap > 0 ? Math.min(100, (exam.studentCount / cap) * 100) : 0;

    const allocation: RoomAllocation = {
      subject: exam.subject,
      slotIndex: exam.slotIndex,
      day: exam.day,
      slotInDay: exam.slotInDay,
      slotLabel: exam.slotLabel,
      studentCount: exam.studentCount,
      roomName: chosen?.name ?? null,
      roomCapacity: cap,
      utilization,
      status: isOverflow || !chosen ? 'overflow' : 'allocated',
    };
    roomAllocations.push(allocation);

    roomTrace.push({
      stepIndex: roomTrace.length,
      title: chosen
        ? isOverflow
          ? `Overflow Warning: ${exam.subject} → ${chosen.name}`
          : `Allocate ${exam.subject} (${exam.studentCount}) → ${chosen.name} (${cap})`
        : `No Room Free: ${exam.subject}`,
      description: chosen
        ? isOverflow
          ? `${exam.subject} needs ${exam.studentCount} seats in ${exam.slotLabel}, exceeding available free rooms. Assigned largest free room ${chosen.name} (${cap} seats) with overflow.`
          : `First free room in ${exam.slotLabel} fitting ${exam.studentCount} students is ${chosen.name} (capacity ${cap}, ${utilization.toFixed(
              0
            )}% utilization).`
        : `All rooms in ${exam.slotLabel} are already occupied!`,
      activeLines: chosen && !isOverflow ? [5, 6, 7, 8] : [5, 6, 7, 9],
      sortedQueue: buildQueueSnapshot(),
      currentSubject: exam.subject,
      currentSlotIndex: exam.slotIndex,
      currentStudentCount: exam.studentCount,
      evaluatedRooms: roomsSorted.map((r) => {
        const wasSelected = chosen?.name === r.name;
        // Note: show occupied status prior to this assignment for clarity
        const wasOccupiedBefore = occupied.has(r.name) && !wasSelected;
        return {
          roomName: r.name,
          capacity: r.capacity,
          occupiedInSlot: wasOccupiedBefore,
          fitsCapacity: r.capacity >= exam.studentCount,
          selected: wasSelected,
        };
      }),
      chosenRoom: chosen?.name ?? null,
      allocationsSoFar: [...roomAllocations],
    });
  }

  roomTrace.push({
    stepIndex: roomTrace.length,
    title: 'Room Allocation Complete',
    description: `Assigned rooms to ${roomAllocations.filter((a) => a.roomName).length}/${
      roomAllocations.length
    } scheduled exams.`,
    activeLines: [10],
    sortedQueue: buildQueueSnapshot(),
    currentSubject: null,
    currentSlotIndex: null,
    currentStudentCount: 0,
    evaluatedRooms: roomsSorted.map((r) => ({
      roomName: r.name,
      capacity: r.capacity,
      occupiedInSlot: false,
      fitsCapacity: true,
      selected: false,
    })),
    chosenRoom: null,
    allocationsSoFar: [...roomAllocations],
  });

  // =========================================================================
  // STAGE 4: Invigilator Allocation — Greedy Minimum Load Next
  // =========================================================================
  const sessionsChronological = [...roomAllocations]
    .filter((a) => a.roomName !== null)
    .sort((a, b) => a.slotIndex - b.slotIndex || (a.roomName ?? '').localeCompare(b.roomName ?? ''));

  const teacherDutyCount: Record<string, number> = {};
  const busyTeachersBySlot: Record<number, Set<string>> = {};
  for (const t of teachers) {
    teacherDutyCount[t.teacherId] = 0;
  }

  const teacherAssignments: TeacherAssignment[] = [];
  const invigilatorTrace: InvigilatorTraceStep[] = [];

  invigilatorTrace.push({
    stepIndex: 0,
    title: 'Initialize Invigilator Duty Counters',
    description: `Initialized duties[t] = 0 for ${teachers.length} teacher(s) across ${sessionsChronological.length} room session(s).`,
    activeLines: [1, 2],
    currentSession: null,
    teacherLoads: teachers.map((t) => ({
      teacherId: t.teacherId,
      name: t.name,
      department: t.department,
      duties: 0,
      maxDuties: t.maxDuties,
      busyInSlot: false,
      eligible: t.maxDuties > 0,
      selected: false,
    })),
    chosenTeacherId: null,
    assignmentsSoFar: [],
  });

  for (const session of sessionsChronological) {
    if (!busyTeachersBySlot[session.slotIndex]) {
      busyTeachersBySlot[session.slotIndex] = new Set();
    }
    const busyInSlot = busyTeachersBySlot[session.slotIndex];

    const eligibleTeachers = teachers
      .filter((t) => !busyInSlot.has(t.teacherId) && (teacherDutyCount[t.teacherId] ?? 0) < t.maxDuties)
      .sort(
        (a, b) =>
          (teacherDutyCount[a.teacherId] ?? 0) - (teacherDutyCount[b.teacherId] ?? 0) ||
          a.teacherId.localeCompare(b.teacherId)
      );

    const chosenTeacher = eligibleTeachers[0] ?? null;
    if (chosenTeacher) {
      teacherDutyCount[chosenTeacher.teacherId] = (teacherDutyCount[chosenTeacher.teacherId] ?? 0) + 1;
      busyInSlot.add(chosenTeacher.teacherId);
    }

    const assignment: TeacherAssignment = {
      subject: session.subject,
      slotIndex: session.slotIndex,
      day: session.day,
      slotInDay: session.slotInDay,
      slotLabel: session.slotLabel,
      roomName: session.roomName!,
      teacherId: chosenTeacher?.teacherId ?? null,
      teacherName: chosenTeacher?.name ?? null,
      department: chosenTeacher?.department ?? null,
      status: chosenTeacher ? 'assigned' : 'unfilled',
    };
    teacherAssignments.push(assignment);

    invigilatorTrace.push({
      stepIndex: invigilatorTrace.length,
      title: chosenTeacher
        ? `Assign ${chosenTeacher.name} → ${session.subject} (${session.roomName})`
        : `Unfilled Duty: ${session.subject} (${session.roomName})`,
      description: chosenTeacher
        ? `Selected ${chosenTeacher.teacherId} (${chosenTeacher.name}) with minimum load (${
            teacherDutyCount[chosenTeacher.teacherId] - 1
          } → ${teacherDutyCount[chosenTeacher.teacherId]}/${chosenTeacher.maxDuties} duties) in ${
            session.slotLabel
          }.`
        : `No eligible teacher free in ${session.slotLabel} under max duty limits.`,
      activeLines: chosenTeacher ? [3, 4, 6, 7, 8] : [3, 4, 5],
      currentSession: {
        subject: session.subject,
        slotLabel: session.slotLabel,
        roomName: session.roomName!,
      },
      teacherLoads: teachers.map((t) => {
        const wasSelected = chosenTeacher?.teacherId === t.teacherId;
        const dutiesAfter = teacherDutyCount[t.teacherId] ?? 0;
        const wasBusyBefore = busyInSlot.has(t.teacherId) && !wasSelected;
        return {
          teacherId: t.teacherId,
          name: t.name,
          department: t.department,
          duties: dutiesAfter,
          maxDuties: t.maxDuties,
          busyInSlot: wasBusyBefore,
          eligible: !wasBusyBefore && (wasSelected || dutiesAfter < t.maxDuties),
          selected: wasSelected,
        };
      }),
      chosenTeacherId: chosenTeacher?.teacherId ?? null,
      assignmentsSoFar: [...teacherAssignments],
    });
  }

  invigilatorTrace.push({
    stepIndex: invigilatorTrace.length,
    title: 'Invigilator Distribution Complete',
    description: `Assigned ${teacherAssignments.filter((a) => a.status === 'assigned').length}/${
      teacherAssignments.length
    } invigilation session(s).`,
    activeLines: [9],
    currentSession: null,
    teacherLoads: teachers.map((t) => ({
      teacherId: t.teacherId,
      name: t.name,
      department: t.department,
      duties: teacherDutyCount[t.teacherId] ?? 0,
      maxDuties: t.maxDuties,
      busyInSlot: false,
      eligible: (teacherDutyCount[t.teacherId] ?? 0) < t.maxDuties,
      selected: false,
    })),
    chosenTeacherId: null,
    assignmentsSoFar: [...teacherAssignments],
  });

  // =========================================================================
  // STAGE 5: Seating Arrangement — Sequential Allocation
  // =========================================================================
  const roomLookup = new Map(rooms.map((r) => [r.name, r]));
  const seatAssignments: SeatAssignment[] = [];
  const seatingTrace: SeatingTraceStep[] = [];
  const overflowBySubject: Record<string, string[]> = {};

  // Determine granularity: if total seatings <= 120, emit step-by-step per student for first room + summary per room or every student up to 140 steps
  const totalSeatsToAssign = sessionsChronological.reduce((sum, s) => sum + s.studentCount, 0);
  const perStudentTrace = totalSeatsToAssign <= 100;

  for (const session of sessionsChronological) {
    const room = roomLookup.get(session.roomName!);
    if (!room) continue;
    const enrolledStudents = subjectMap[session.subject] ?? [];
    const placedInRoom: SeatAssignment[] = [];
    const overflowStudents: string[] = [];

    seatingTrace.push({
      stepIndex: seatingTrace.length,
      title: `Open Room ${room.name} for ${session.subject}`,
      description: `Preparing ${room.benches} benches × ${room.seatsPerBench} seats (cap ${room.capacity}) for ${enrolledStudents.length} student(s) in ${session.slotLabel}.`,
      activeLines: [1, 2],
      currentSubject: session.subject,
      currentRoomName: room.name,
      currentSlotLabel: session.slotLabel,
      benches: room.benches,
      seatsPerBench: room.seatsPerBench,
      roomCapacity: room.capacity,
      totalStudentsInExam: enrolledStudents.length,
      currentStudentId: null,
      currentBench: 1,
      currentSeat: 1,
      seatsPlacedInRoom: [],
      overflowStudents: [],
    });

    let bench = 1;
    let seat = 1;
    let placedCount = 0;

    for (const studentId of enrolledStudents) {
      if (bench > room.benches || placedCount >= room.capacity) {
        overflowStudents.push(studentId);
        if (perStudentTrace) {
          seatingTrace.push({
            stepIndex: seatingTrace.length,
            title: `Capacity Overflow: ${studentId}`,
            description: `Room ${room.name} reached capacity (${room.capacity}). ${studentId} flagged as overflow.`,
            activeLines: [4, 5],
            currentSubject: session.subject,
            currentRoomName: room.name,
            currentSlotLabel: session.slotLabel,
            benches: room.benches,
            seatsPerBench: room.seatsPerBench,
            roomCapacity: room.capacity,
            totalStudentsInExam: enrolledStudents.length,
            currentStudentId: studentId,
            currentBench: null,
            currentSeat: null,
            seatsPlacedInRoom: [...placedInRoom],
            overflowStudents: [...overflowStudents],
          });
        }
        continue;
      }

      const seatObj: SeatAssignment = {
        studentId,
        subject: session.subject,
        roomName: room.name,
        slotIndex: session.slotIndex,
        slotLabel: session.slotLabel,
        bench,
        seat,
      };
      placedInRoom.push(seatObj);
      seatAssignments.push(seatObj);
      placedCount++;

      const placedBench = bench;
      const placedSeat = seat;

      seat++;
      if (seat > room.seatsPerBench) {
        seat = 1;
        bench++;
      }

      if (perStudentTrace) {
        seatingTrace.push({
          stepIndex: seatingTrace.length,
          title: `Seat ${studentId} → ${room.name} Bench ${placedBench}, Seat ${placedSeat}`,
          description: `Placed ${studentId} (${placedCount}/${enrolledStudents.length}) sequentially at Bench ${placedBench}, Seat ${placedSeat}.`,
          activeLines: [3, 6, 7, 8],
          currentSubject: session.subject,
          currentRoomName: room.name,
          currentSlotLabel: session.slotLabel,
          benches: room.benches,
          seatsPerBench: room.seatsPerBench,
          roomCapacity: room.capacity,
          totalStudentsInExam: enrolledStudents.length,
          currentStudentId: studentId,
          currentBench: placedBench,
          currentSeat: placedSeat,
          seatsPlacedInRoom: [...placedInRoom],
          overflowStudents: [...overflowStudents],
        });
      }
    }

    overflowBySubject[session.subject] = overflowStudents;

    if (!perStudentTrace) {
      seatingTrace.push({
        stepIndex: seatingTrace.length,
        title: `Completed Seating: ${session.subject} in ${room.name}`,
        description: `Seated ${placedInRoom.length} student(s) across ${room.benches} benches (${
          room.capacity - placedInRoom.length
        } empty seat(s)${overflowStudents.length ? `, ${overflowStudents.length} overflow` : ''}).`,
        activeLines: [3, 6, 7, 8, 9],
        currentSubject: session.subject,
        currentRoomName: room.name,
        currentSlotLabel: session.slotLabel,
        benches: room.benches,
        seatsPerBench: room.seatsPerBench,
        roomCapacity: room.capacity,
        totalStudentsInExam: enrolledStudents.length,
        currentStudentId: placedInRoom[placedInRoom.length - 1]?.studentId ?? null,
        currentBench: placedInRoom[placedInRoom.length - 1]?.bench ?? null,
        currentSeat: placedInRoom[placedInRoom.length - 1]?.seat ?? null,
        seatsPlacedInRoom: [...placedInRoom],
        overflowStudents: [...overflowStudents],
      });
    }
  }

  // Combine final ScheduledExam list
  const teacherBySubject = new Map(teacherAssignments.map((a) => [a.subject, a]));
  const allocationBySubject = new Map(roomAllocations.map((a) => [a.subject, a]));

  const scheduledExams: ScheduledExam[] = allSubjects
    .map((subject) => {
      const color = nodeColors[subject] ?? 0;
      const slotInfo = formatSlotLabel(color, config);
      const roomAlloc = allocationBySubject.get(subject);
      const teacherAssign = teacherBySubject.get(subject);
      const stuIds = subjectMap[subject] ?? [];
      return {
        subject,
        color,
        slotIndex: color,
        day: slotInfo.day,
        slotInDay: slotInfo.slotInDay,
        slotLabel: slotInfo.slotLabel,
        studentCount: stuIds.length,
        studentIds: stuIds,
        roomName: roomAlloc?.roomName ?? null,
        roomCapacity: roomAlloc?.roomCapacity ?? 0,
        utilization: roomAlloc?.utilization ?? 0,
        teacherId: teacherAssign?.teacherId ?? null,
        teacherName: teacherAssign?.teacherName ?? null,
        teacherDepartment: teacherAssign?.department ?? null,
        overflowSeatCount: overflowBySubject[subject]?.length ?? 0,
      };
    })
    .sort((a, b) => a.slotIndex - b.slotIndex || a.subject.localeCompare(b.subject));

  const quality = analyzeScheduleQuality(
    students,
    rooms,
    teachers,
    config,
    scheduledExams,
    totalSlotsUsed
  );

  return {
    subjectMap,
    conflictGraph,
    graphTrace,
    dsaturTrace,
    roomTrace,
    invigilatorTrace,
    seatingTrace,
    scheduledExams,
    roomAllocations,
    teacherAssignments,
    seatAssignments,
    quality,
    totalSlotsUsed,
    exceededConfiguredSlots: totalSlotsUsed > availableSlots,
  };
}

export function analyzeScheduleQuality(
  students: StudentEnrollment[],
  rooms: ExamRoom[],
  teachers: Teacher[],
  config: SchedulerConfig,
  scheduledExams: ScheduledExam[],
  totalSlotsUsed: number
): QualityReport {
  const examBySubject = new Map(scheduledExams.map((e) => [e.subject, e]));

  // 1. Real student conflict count & study gap calculation
  let studentConflicts = 0;
  let totalGapsSum = 0;
  let totalGapPairs = 0;
  let minStudyGapObserved: number | null = null;

  for (const s of students) {
    const slots: number[] = [];
    for (const subj of s.subjects) {
      const exam = examBySubject.get(subj.trim().toUpperCase());
      if (exam) slots.push(exam.slotIndex);
    }
    slots.sort((a, b) => a - b);

    for (let i = 0; i < slots.length - 1; i++) {
      const diff = slots[i + 1] - slots[i];
      if (diff === 0) {
        studentConflicts++;
      } else {
        const gapSlots = diff - 1;
        totalGapsSum += gapSlots;
        totalGapPairs++;
        if (minStudyGapObserved === null || gapSlots < minStudyGapObserved) {
          minStudyGapObserved = gapSlots;
        }
      }
    }
  }

  const averageStudyGapSlots = totalGapPairs > 0 ? totalGapsSum / totalGapPairs : 0;

  // 2. Real room conflict count & capacity overflows
  const roomSlotSeen = new Set<string>();
  let roomConflicts = 0;
  let capacityOverflows = 0;
  let utilSum = 0;
  let utilCount = 0;

  for (const exam of scheduledExams) {
    if (!exam.roomName) {
      capacityOverflows++;
      continue;
    }
    const key = `${exam.slotIndex}||${exam.roomName}`;
    if (roomSlotSeen.has(key)) {
      roomConflicts++;
    }
    roomSlotSeen.add(key);

    if (exam.studentCount > exam.roomCapacity) {
      capacityOverflows++;
    }
    utilSum += Math.min(100, (exam.studentCount / Math.max(1, exam.roomCapacity)) * 100);
    utilCount++;
  }

  const averageRoomUtilization = utilCount > 0 ? utilSum / utilCount : 0;

  // 3. Real teacher conflict count, unfilled duties & balance score
  const teacherSlotSeen = new Set<string>();
  const dutyCounts: Record<string, number> = {};
  for (const t of teachers) dutyCounts[t.teacherId] = 0;

  let teacherConflicts = 0;
  let unfilledInvigilations = 0;

  for (const exam of scheduledExams) {
    if (!exam.teacherId) {
      unfilledInvigilations++;
      continue;
    }
    const key = `${exam.slotIndex}||${exam.teacherId}`;
    if (teacherSlotSeen.has(key)) {
      teacherConflicts++;
    }
    teacherSlotSeen.add(key);
    dutyCounts[exam.teacherId] = (dutyCounts[exam.teacherId] ?? 0) + 1;
  }

  for (const t of teachers) {
    if ((dutyCounts[t.teacherId] ?? 0) > t.maxDuties) {
      teacherConflicts++;
    }
  }

  const loads = teachers.map((t) => dutyCounts[t.teacherId] ?? 0);
  let teacherBalanceScore = 100;
  if (loads.length > 1) {
    const mean = loads.reduce((a, b) => a + b, 0) / loads.length;
    const variance = loads.reduce((sum, x) => sum + Math.pow(x - mean, 2), 0) / loads.length;
    const stdDev = Math.sqrt(variance);
    teacherBalanceScore = Math.max(0, Math.round(100 - stdDev * 25));
  }

  // 4. Department & slot distribution fairness
  const examsPerSlot: Record<number, number> = {};
  for (const exam of scheduledExams) {
    examsPerSlot[exam.slotIndex] = (examsPerSlot[exam.slotIndex] ?? 0) + 1;
  }
  const slotCounts = Object.values(examsPerSlot);
  let departmentFairnessScore = 100;
  if (slotCounts.length > 1) {
    const meanS = slotCounts.reduce((a, b) => a + b, 0) / slotCounts.length;
    const varS = slotCounts.reduce((sum, x) => sum + Math.pow(x - meanS, 2), 0) / slotCounts.length;
    departmentFairnessScore = Math.max(0, Math.round(100 - Math.sqrt(varS) * 18));
  }

  // 5. Overall Quality Score (0..100)
  const availableSlots = config.examDays * config.slotsPerDay;
  let score = 100;
  score -= studentConflicts * 25;
  score -= roomConflicts * 25;
  score -= teacherConflicts * 20;
  score -= capacityOverflows * 15;
  score -= unfilledInvigilations * 10;

  if (totalSlotsUsed > availableSlots) {
    score -= (totalSlotsUsed - availableSlots) * 8;
  }

  // Reward high utilization and healthy study gaps
  if (averageRoomUtilization < 60 && utilCount > 0) {
    score -= Math.round((60 - averageRoomUtilization) * 0.25);
  }
  if (config.enforceStudyGap && minStudyGapObserved !== null && minStudyGapObserved < config.minStudyGap) {
    score -= 8;
  }
  score -= Math.round((100 - teacherBalanceScore) * 0.15);

  const overallScore = Math.max(0, Math.min(100, Math.round(score)));
  const rating: QualityReport['rating'] =
    overallScore >= 90
      ? 'Excellent'
      : overallScore >= 75
        ? 'Good'
        : overallScore >= 55
          ? 'Fair'
          : 'Needs Attention';

  const suggestions: string[] = [];
  if (studentConflicts === 0 && roomConflicts === 0 && teacherConflicts === 0) {
    suggestions.push('Zero hard conflicts detected across all students, rooms, and invigilators.');
  }
  if (totalSlotsUsed > availableSlots) {
    suggestions.push(
      `DSATUR required ${totalSlotsUsed} slots, exceeding the configured ${availableSlots} slots. Increase exam days or slots per day, or relax minimum study gap.`
    );
  }
  if (capacityOverflows > 0) {
    suggestions.push(
      `${capacityOverflows} exam(s) exceeded room seating capacity. Add larger rooms or increase benches in the Rooms tab.`
    );
  }
  if (unfilledInvigilations > 0) {
    suggestions.push(
      `${unfilledInvigilations} exam session(s) could not be assigned an invigilator. Add teachers or raise max duty limits.`
    );
  }
  if (
    config.enforceStudyGap &&
    minStudyGapObserved !== null &&
    minStudyGapObserved < config.minStudyGap
  ) {
    suggestions.push(
      `Minimum observed study gap (${minStudyGapObserved} slot) is below target (${config.minStudyGap}). Increasing exam days will allow wider study gaps.`
    );
  }
  if (averageRoomUtilization < 60 && rooms.length > 0) {
    suggestions.push(
      `Average room utilization is ${averageRoomUtilization.toFixed(
        1
      )}%. Consider assigning smaller rooms to smaller electives.`
    );
  }
  if (suggestions.length === 1) {
    suggestions.push(
      `Average student preparation gap is ${averageStudyGapSlots.toFixed(
        2
      )} slot(s) with ${averageRoomUtilization.toFixed(1)}% room utilization.`
    );
  }

  return {
    overallScore,
    rating,
    studentConflicts,
    teacherConflicts,
    roomConflicts,
    unscheduledSubjects: 0,
    capacityOverflows,
    unfilledInvigilations,
    averageStudyGapSlots,
    minStudyGapObserved,
    averageRoomUtilization,
    teacherBalanceScore,
    departmentFairnessScore,
    totalSlotsUsed,
    availableSlots,
    suggestions,
  };
}
