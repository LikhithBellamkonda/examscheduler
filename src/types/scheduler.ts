export interface StudentEnrollment {
  studentId: string;
  subjects: string[];
}

export interface ValidationIssue {
  row: number;
  source: 'students' | 'rooms' | 'teachers';
  message: string;
  severity: 'warning' | 'error';
}

export interface ExamRoom {
  name: string;
  benches: number;
  seatsPerBench: number;
  capacity: number;
}

export interface Teacher {
  teacherId: string;
  name: string;
  department: string;
  maxDuties: number;
}

export interface SchedulerConfig {
  examDays: number;
  slotsPerDay: number;
  minStudyGap: number; // minimum slot index difference between exams for the same student (0 = adjacent allowed, 1 = at least 1 gap slot)
  enforceStudyGap: boolean;
  slotNames: string[];
}

export interface GraphNode {
  id: string; // subject code
  enrollment: number;
  degree: number;
  x: number;
  y: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  weight: number; // shared students count
  sharedStudents: string[];
}

export interface ConflictGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
  adjacency: Record<string, Record<string, number>>;
  vertexCount: number;
  edgeCount: number;
  density: number;
}

export interface GraphTraceStep {
  stepIndex: number;
  title: string;
  description: string;
  activeLines: number[];
  currentStudentId: string | null;
  highlightedSubjects: string[];
  highlightedEdges: Array<{ source: string; target: string }>;
  nodesSnapshot: GraphNode[];
  edgesSnapshot: GraphEdge[];
  metrics: {
    vertices: number;
    edges: number;
    density: number;
  };
}

export interface DsaturCandidate {
  id: string;
  saturation: number;
  degree: number;
  enrollment: number;
}

export interface DsaturTraceStep {
  stepIndex: number;
  title: string;
  description: string;
  activeLines: number[];
  selectedNode: string | null;
  candidates: DsaturCandidate[];
  forbiddenColors: number[];
  gapBlockedColors: number[];
  assignedColor: number | null;
  assignedSlotLabel: string | null;
  nodeColors: Record<string, number>;
  nodeSaturations: Record<string, number>;
}

export interface RoomAllocation {
  subject: string;
  slotIndex: number;
  day: number;
  slotInDay: number;
  slotLabel: string;
  studentCount: number;
  roomName: string | null;
  roomCapacity: number;
  utilization: number; // percentage 0..100
  status: 'allocated' | 'overflow';
}

export interface RoomTraceStep {
  stepIndex: number;
  title: string;
  description: string;
  activeLines: number[];
  sortedQueue: Array<{ subject: string; studentCount: number; slotLabel: string; assignedRoom: string | null }>;
  currentSubject: string | null;
  currentSlotIndex: number | null;
  currentStudentCount: number;
  evaluatedRooms: Array<{
    roomName: string;
    capacity: number;
    occupiedInSlot: boolean;
    fitsCapacity: boolean;
    selected: boolean;
  }>;
  chosenRoom: string | null;
  allocationsSoFar: RoomAllocation[];
}

export interface TeacherAssignment {
  subject: string;
  slotIndex: number;
  day: number;
  slotInDay: number;
  slotLabel: string;
  roomName: string;
  teacherId: string | null;
  teacherName: string | null;
  department: string | null;
  status: 'assigned' | 'unfilled';
}

export interface InvigilatorTraceStep {
  stepIndex: number;
  title: string;
  description: string;
  activeLines: number[];
  currentSession: {
    subject: string;
    slotLabel: string;
    roomName: string;
  } | null;
  teacherLoads: Array<{
    teacherId: string;
    name: string;
    department: string;
    duties: number;
    maxDuties: number;
    busyInSlot: boolean;
    eligible: boolean;
    selected: boolean;
  }>;
  chosenTeacherId: string | null;
  assignmentsSoFar: TeacherAssignment[];
}

export interface SeatAssignment {
  studentId: string;
  subject: string;
  roomName: string;
  slotIndex: number;
  slotLabel: string;
  bench: number;
  seat: number;
}

export interface SeatingTraceStep {
  stepIndex: number;
  title: string;
  description: string;
  activeLines: number[];
  currentSubject: string | null;
  currentRoomName: string | null;
  currentSlotLabel: string | null;
  benches: number;
  seatsPerBench: number;
  roomCapacity: number;
  totalStudentsInExam: number;
  currentStudentId: string | null;
  currentBench: number | null;
  currentSeat: number | null;
  seatsPlacedInRoom: SeatAssignment[];
  overflowStudents: string[];
}

export interface ScheduledExam {
  subject: string;
  color: number;
  slotIndex: number;
  day: number;
  slotInDay: number;
  slotLabel: string;
  studentCount: number;
  studentIds: string[];
  roomName: string | null;
  roomCapacity: number;
  utilization: number;
  teacherId: string | null;
  teacherName: string | null;
  teacherDepartment: string | null;
  overflowSeatCount: number;
}

export interface QualityReport {
  overallScore: number; // 0..100
  rating: 'Excellent' | 'Good' | 'Fair' | 'Needs Attention';
  studentConflicts: number;
  teacherConflicts: number;
  roomConflicts: number;
  unscheduledSubjects: number;
  capacityOverflows: number;
  unfilledInvigilations: number;
  averageStudyGapSlots: number;
  minStudyGapObserved: number | null;
  averageRoomUtilization: number;
  teacherBalanceScore: number; // 0..100
  departmentFairnessScore: number; // 0..100
  totalSlotsUsed: number;
  availableSlots: number;
  suggestions: string[];
}

export interface SchedulerResult {
  subjectMap: Record<string, string[]>;
  conflictGraph: ConflictGraph;
  graphTrace: GraphTraceStep[];
  dsaturTrace: DsaturTraceStep[];
  roomTrace: RoomTraceStep[];
  invigilatorTrace: InvigilatorTraceStep[];
  seatingTrace: SeatingTraceStep[];
  scheduledExams: ScheduledExam[];
  roomAllocations: RoomAllocation[];
  teacherAssignments: TeacherAssignment[];
  seatAssignments: SeatAssignment[];
  quality: QualityReport;
  totalSlotsUsed: number;
  exceededConfiguredSlots: boolean;
}

export interface SavedRun {
  id: string;
  name: string;
  createdAt: string;
  studentCount: number;
  subjectCount: number;
  roomCount: number;
  teacherCount: number;
  totalSlotsUsed: number;
  qualityScore: number;
  rating: QualityReport['rating'];
  students: StudentEnrollment[];
  rooms: ExamRoom[];
  teachers: Teacher[];
  config: SchedulerConfig;
}

export type AlgorithmId = 'graph' | 'dsatur' | 'rooms' | 'invigilators' | 'seating';
