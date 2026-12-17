import {
  ExamRoom,
  SchedulerConfig,
  StudentEnrollment,
  Teacher,
  ValidationIssue,
} from '../types/scheduler';

export interface DatasetPreset {
  id: string;
  name: string;
  summary: string;
  students: StudentEnrollment[];
  rooms: ExamRoom[];
  teachers: Teacher[];
  config: SchedulerConfig;
}

export const DEFAULT_CONFIG: SchedulerConfig = {
  examDays: 4,
  slotsPerDay: 2,
  minStudyGap: 1,
  enforceStudyGap: true,
  slotNames: ['Morning', 'Afternoon', 'Evening'],
};

export const DATASET_PRESETS: DatasetPreset[] = [
  {
    id: 'university-cs',
    name: 'CS Mid-Term (Balanced)',
    summary: '36 students · 8 subjects · 4 rooms · 6 teachers',
    config: {
      examDays: 4,
      slotsPerDay: 2,
      minStudyGap: 1,
      enforceStudyGap: true,
      slotNames: ['Morning', 'Afternoon', 'Evening'],
    },
    students: [
      { studentId: 'S001', subjects: ['DAA', 'DBMS', 'AI', 'OS'] },
      { studentId: 'S002', subjects: ['DAA', 'DBMS', 'CN'] },
      { studentId: 'S003', subjects: ['AI', 'DAA', 'ML'] },
      { studentId: 'S004', subjects: ['DBMS', 'TOC', 'OS'] },
      { studentId: 'S005', subjects: ['DAA', 'TOC', 'SE'] },
      { studentId: 'S006', subjects: ['AI', 'ML', 'CN'] },
      { studentId: 'S007', subjects: ['OS', 'CN', 'SE'] },
      { studentId: 'S008', subjects: ['DAA', 'AI', 'DBMS'] },
      { studentId: 'S009', subjects: ['TOC', 'SE', 'ML'] },
      { studentId: 'S010', subjects: ['DBMS', 'CN', 'OS'] },
      { studentId: 'S011', subjects: ['DAA', 'ML', 'SE'] },
      { studentId: 'S012', subjects: ['AI', 'TOC', 'DBMS'] },
      { studentId: 'S013', subjects: ['OS', 'DAA', 'CN'] },
      { studentId: 'S014', subjects: ['ML', 'SE', 'AI'] },
      { studentId: 'S015', subjects: ['TOC', 'CN', 'DBMS'] },
      { studentId: 'S016', subjects: ['DAA', 'OS', 'SE'] },
      { studentId: 'S017', subjects: ['AI', 'CN', 'ML'] },
      { studentId: 'S018', subjects: ['DBMS', 'SE', 'DAA'] },
      { studentId: 'S019', subjects: ['TOC', 'OS', 'AI'] },
      { studentId: 'S020', subjects: ['CN', 'ML', 'DAA'] },
      { studentId: 'S021', subjects: ['DBMS', 'AI', 'SE'] },
      { studentId: 'S022', subjects: ['OS', 'TOC', 'CN'] },
      { studentId: 'S023', subjects: ['ML', 'DAA', 'DBMS'] },
      { studentId: 'S024', subjects: ['SE', 'AI', 'OS'] },
      { studentId: 'S025', subjects: ['CN', 'TOC', 'ML'] },
      { studentId: 'S026', subjects: ['DAA', 'DBMS', 'SE'] },
      { studentId: 'S027', subjects: ['AI', 'OS', 'CN'] },
      { studentId: 'S028', subjects: ['TOC', 'ML', 'DBMS'] },
      { studentId: 'S029', subjects: ['SE', 'DAA', 'AI'] },
      { studentId: 'S030', subjects: ['OS', 'CN', 'ML'] },
      { studentId: 'S031', subjects: ['DAA', 'TOC', 'DBMS'] },
      { studentId: 'S032', subjects: ['AI', 'SE', 'CN'] },
      { studentId: 'S033', subjects: ['OS', 'ML', 'DAA'] },
      { studentId: 'S034', subjects: ['DBMS', 'TOC', 'SE'] },
      { studentId: 'S035', subjects: ['CN', 'AI', 'ML'] },
      { studentId: 'S036', subjects: ['DAA', 'OS', 'DBMS'] },
    ],
    rooms: [
      { name: 'A101', benches: 10, seatsPerBench: 2, capacity: 20 },
      { name: 'A102', benches: 9, seatsPerBench: 2, capacity: 18 },
      { name: 'B201', benches: 8, seatsPerBench: 2, capacity: 16 },
      { name: 'C301', benches: 6, seatsPerBench: 2, capacity: 12 },
    ],
    teachers: [
      { teacherId: 'T01', name: 'Dr. Ananya Rao', department: 'CSE', maxDuties: 3 },
      { teacherId: 'T02', name: 'Prof. Vikram Menon', department: 'CSE', maxDuties: 3 },
      { teacherId: 'T03', name: 'Dr. Meera Iyer', department: 'AI & DS', maxDuties: 3 },
      { teacherId: 'T04', name: 'Prof. Rohan Kulkarni', department: 'IT', maxDuties: 3 },
      { teacherId: 'T05', name: 'Dr. Kavita Nair', department: 'CSE', maxDuties: 2 },
      { teacherId: 'T06', name: 'Prof. Siddharth Bose', department: 'Math', maxDuties: 2 },
    ],
  },
  {
    id: 'prd-minimal',
    name: 'Compact PRD Walkthrough',
    summary: '6 students · 4 subjects · 2 rooms · 3 teachers',
    config: {
      examDays: 2,
      slotsPerDay: 2,
      minStudyGap: 0,
      enforceStudyGap: false,
      slotNames: ['Morning', 'Afternoon', 'Evening'],
    },
    students: [
      { studentId: 'S001', subjects: ['DAA', 'DBMS', 'AI'] },
      { studentId: 'S002', subjects: ['DBMS', 'TOC'] },
      { studentId: 'S003', subjects: ['AI', 'DAA'] },
      { studentId: 'S004', subjects: ['DAA', 'TOC'] },
      { studentId: 'S005', subjects: ['DBMS', 'AI'] },
      { studentId: 'S006', subjects: ['TOC', 'AI'] },
    ],
    rooms: [
      { name: 'A101', benches: 4, seatsPerBench: 2, capacity: 8 },
      { name: 'A102', benches: 3, seatsPerBench: 2, capacity: 6 },
    ],
    teachers: [
      { teacherId: 'T01', name: 'Dr. Sharma', department: 'CSE', maxDuties: 2 },
      { teacherId: 'T02', name: 'Prof. Patel', department: 'CSE', maxDuties: 2 },
      { teacherId: 'T03', name: 'Dr. Gupta', department: 'IT', maxDuties: 2 },
    ],
  },
  {
    id: 'engineering-final',
    name: 'Engineering Final (Multi-Dept)',
    summary: '30 students · 10 subjects · 5 rooms · 6 teachers',
    config: {
      examDays: 5,
      slotsPerDay: 2,
      minStudyGap: 1,
      enforceStudyGap: true,
      slotNames: ['Morning', 'Afternoon', 'Evening'],
    },
    students: [
      { studentId: 'S101', subjects: ['MATH', 'PHYS', 'CHEM', 'CS101'] },
      { studentId: 'S102', subjects: ['MATH', 'CS101', 'DS', 'ENG'] },
      { studentId: 'S103', subjects: ['PHYS', 'CHEM', 'BIO', 'STAT'] },
      { studentId: 'S104', subjects: ['CS101', 'DS', 'ALG', 'DB'] },
      { studentId: 'S105', subjects: ['MATH', 'STAT', 'ALG', 'ML'] },
      { studentId: 'S106', subjects: ['CHEM', 'BIO', 'ENG'] },
      { studentId: 'S107', subjects: ['DS', 'ALG', 'DB', 'ML'] },
      { studentId: 'S108', subjects: ['PHYS', 'MATH', 'STAT'] },
      { studentId: 'S109', subjects: ['CS101', 'ENG', 'DB'] },
      { studentId: 'S110', subjects: ['BIO', 'CHEM', 'ML'] },
      { studentId: 'S111', subjects: ['MATH', 'DS', 'ALG'] },
      { studentId: 'S112', subjects: ['PHYS', 'ENG', 'CS101'] },
      { studentId: 'S113', subjects: ['STAT', 'DB', 'ML'] },
      { studentId: 'S114', subjects: ['CHEM', 'MATH', 'BIO'] },
      { studentId: 'S115', subjects: ['ALG', 'CS101', 'DS'] },
      { studentId: 'S116', subjects: ['ENG', 'STAT', 'PHYS'] },
      { studentId: 'S117', subjects: ['DB', 'ML', 'MATH'] },
      { studentId: 'S118', subjects: ['BIO', 'CS101', 'CHEM'] },
      { studentId: 'S119', subjects: ['DS', 'STAT', 'ENG'] },
      { studentId: 'S120', subjects: ['ALG', 'ML', 'PHYS'] },
      { studentId: 'S121', subjects: ['MATH', 'DB', 'CS101'] },
      { studentId: 'S122', subjects: ['CHEM', 'ENG', 'STAT'] },
      { studentId: 'S123', subjects: ['BIO', 'ALG', 'DS'] },
      { studentId: 'S124', subjects: ['ML', 'CS101', 'PHYS'] },
      { studentId: 'S125', subjects: ['DB', 'MATH', 'ENG'] },
      { studentId: 'S126', subjects: ['STAT', 'CHEM', 'DS'] },
      { studentId: 'S127', subjects: ['ALG', 'BIO', 'ML'] },
      { studentId: 'S128', subjects: ['CS101', 'STAT', 'DB'] },
      { studentId: 'S129', subjects: ['PHYS', 'DS', 'MATH'] },
      { studentId: 'S130', subjects: ['ENG', 'ML', 'CHEM'] },
    ],
    rooms: [
      { name: 'H101', benches: 10, seatsPerBench: 2, capacity: 20 },
      { name: 'H102', benches: 8, seatsPerBench: 2, capacity: 16 },
      { name: 'L204', benches: 7, seatsPerBench: 2, capacity: 14 },
      { name: 'S105', benches: 6, seatsPerBench: 2, capacity: 12 },
      { name: 'S106', benches: 5, seatsPerBench: 2, capacity: 10 },
    ],
    teachers: [
      { teacherId: 'T11', name: 'Dr. Elena Vance', department: 'Mathematics', maxDuties: 3 },
      { teacherId: 'T12', name: 'Prof. Marcus Cole', department: 'Physics', maxDuties: 3 },
      { teacherId: 'T13', name: 'Dr. Priya Singh', department: 'Computer Sci', maxDuties: 3 },
      { teacherId: 'T14', name: 'Prof. David Kim', department: 'Chemistry', maxDuties: 3 },
      { teacherId: 'T15', name: 'Dr. Hannah Brooks', department: 'Biology', maxDuties: 2 },
      { teacherId: 'T16', name: 'Prof. Arjun Desai', department: 'Statistics', maxDuties: 2 },
    ],
  },
  {
    id: 'tight-capacity',
    name: 'Tight Capacity & High Conflict',
    summary: '20 students · 7 subjects · 2 small rooms · 3 teachers',
    config: {
      examDays: 3,
      slotsPerDay: 2,
      minStudyGap: 1,
      enforceStudyGap: true,
      slotNames: ['Morning', 'Afternoon', 'Evening'],
    },
    students: [
      { studentId: 'S201', subjects: ['ALGO', 'SYS', 'NET', 'SEC'] },
      { studentId: 'S202', subjects: ['ALGO', 'SYS', 'DB2'] },
      { studentId: 'S203', subjects: ['ALGO', 'NET', 'HCI'] },
      { studentId: 'S204', subjects: ['SYS', 'SEC', 'CLOUD'] },
      { studentId: 'S205', subjects: ['ALGO', 'DB2', 'CLOUD'] },
      { studentId: 'S206', subjects: ['NET', 'HCI', 'SEC'] },
      { studentId: 'S207', subjects: ['ALGO', 'SYS', 'HCI'] },
      { studentId: 'S208', subjects: ['DB2', 'CLOUD', 'NET'] },
      { studentId: 'S209', subjects: ['ALGO', 'SEC', 'DB2'] },
      { studentId: 'S210', subjects: ['SYS', 'NET', 'CLOUD'] },
      { studentId: 'S211', subjects: ['ALGO', 'HCI', 'SEC'] },
      { studentId: 'S212', subjects: ['DB2', 'SYS', 'NET'] },
      { studentId: 'S213', subjects: ['ALGO', 'CLOUD', 'HCI'] },
      { studentId: 'S214', subjects: ['SEC', 'DB2', 'SYS'] },
      { studentId: 'S215', subjects: ['ALGO', 'NET', 'CLOUD'] },
      { studentId: 'S216', subjects: ['HCI', 'SEC', 'DB2'] },
      { studentId: 'S217', subjects: ['ALGO', 'SYS', 'NET'] },
      { studentId: 'S218', subjects: ['CLOUD', 'HCI', 'SEC'] },
      { studentId: 'S219', subjects: ['ALGO', 'DB2', 'SYS'] },
      { studentId: 'S220', subjects: ['NET', 'SEC', 'CLOUD'] },
    ],
    rooms: [
      { name: 'R101', benches: 6, seatsPerBench: 2, capacity: 12 },
      { name: 'R102', benches: 5, seatsPerBench: 2, capacity: 10 },
    ],
    teachers: [
      { teacherId: 'T21', name: 'Dr. Nina Kapoor', department: 'Systems', maxDuties: 3 },
      { teacherId: 'T22', name: 'Prof. Leo Alvarez', department: 'Security', maxDuties: 2 },
      { teacherId: 'T23', name: 'Dr. Samira Haddad', department: 'Networks', maxDuties: 2 },
    ],
  },
  {
    id: 'three-slot-large',
    name: '3-Slot Lecture Halls',
    summary: '40 students · 9 subjects · 3 large halls · 3 slots/day',
    config: {
      examDays: 3,
      slotsPerDay: 3,
      minStudyGap: 1,
      enforceStudyGap: true,
      slotNames: ['Morning', 'Afternoon', 'Evening'],
    },
    students: Array.from({ length: 40 }, (_, i) => {
      const id = `S${String(301 + i)}`;
      const pool = ['ECON', 'FIN', 'ACC', 'MKT', 'OPS', 'STAT', 'LAW', 'ETH', 'DATA'];
      const s1 = pool[i % pool.length];
      const s2 = pool[(i + 2) % pool.length];
      const s3 = pool[(i + 5) % pool.length];
      return { studentId: id, subjects: Array.from(new Set([s1, s2, s3])) };
    }),
    rooms: [
      { name: 'AUD-1', benches: 10, seatsPerBench: 3, capacity: 30 },
      { name: 'LH-201', benches: 8, seatsPerBench: 2, capacity: 16 },
      { name: 'LH-202', benches: 7, seatsPerBench: 2, capacity: 14 },
    ],
    teachers: [
      { teacherId: 'T31', name: 'Prof. Grace Lin', department: 'Finance', maxDuties: 2 },
      { teacherId: 'T32', name: 'Dr. Omar Farooq', department: 'Economics', maxDuties: 2 },
      { teacherId: 'T33', name: 'Prof. Claire Bennett', department: 'Law', maxDuties: 2 },
      { teacherId: 'T34', name: 'Dr. Ravi Verma', department: 'Analytics', maxDuties: 2 },
      { teacherId: 'T35', name: 'Prof. Sonia Mehta', department: 'Marketing', maxDuties: 2 },
    ],
  },
];

export function studentsToCSV(students: StudentEnrollment[]): string {
  const rows = students.map((s) => `${s.studentId},"${s.subjects.join('; ')}"`);
  return ['StudentID,Subjects', ...rows].join('\n');
}

export function roomsToCSV(rooms: ExamRoom[]): string {
  const rows = rooms.map((r) => `${r.name},${r.benches},${r.seatsPerBench},${r.capacity}`);
  return ['Room,Benches,SeatsPerBench,Capacity', ...rows].join('\n');
}

export function teachersToCSV(teachers: Teacher[]): string {
  const rows = teachers.map(
    (t) => `${t.teacherId},"${t.name}","${t.department}",${t.maxDuties}`
  );
  return ['TeacherID,Name,Department,MaxDuties', ...rows].join('\n');
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseEnrollmentCSV(csvText: string): {
  students: StudentEnrollment[];
  issues: ValidationIssue[];
} {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const issues: ValidationIssue[] = [];
  const studentMap = new Map<string, Set<string>>();

  if (lines.length === 0) {
    issues.push({
      row: 1,
      source: 'students',
      message: 'CSV is empty. Expected columns: StudentID, Subjects',
      severity: 'error',
    });
    return { students: [], issues };
  }

  const headerParts = splitCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, ''));
  const hasHeader = headerParts.includes('studentid') || headerParts.includes('subjects');
  const startIdx = hasHeader ? 1 : 0;

  if (hasHeader && (!headerParts.includes('studentid') || !headerParts.includes('subjects'))) {
    issues.push({
      row: 1,
      source: 'students',
      message: 'Header should include StudentID and Subjects columns.',
      severity: 'warning',
    });
  }

  for (let i = startIdx; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const rowNum = i + 1;
    if (cols.length < 2 || !cols[0]) {
      issues.push({
        row: rowNum,
        source: 'students',
        message: `Row ${rowNum} is malformed (missing StudentID or Subjects). Skipped.`,
        severity: 'warning',
      });
      continue;
    }

    const studentId = cols[0].trim();
    const rawSubjects = cols.slice(1).join(';');
    const parsedSubjects = rawSubjects
      .split(/[;|]/)
      .flatMap((part) => part.split(','))
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

    if (parsedSubjects.length === 0) {
      issues.push({
        row: rowNum,
        source: 'students',
        message: `Student ${studentId} has no valid subjects. Skipped.`,
        severity: 'warning',
      });
      continue;
    }

    const uniqueSet = studentMap.get(studentId) ?? new Set<string>();
    const beforeSize = uniqueSet.size;
    let duplicates = 0;
    for (const subj of parsedSubjects) {
      if (uniqueSet.has(subj)) {
        duplicates++;
      } else {
        uniqueSet.add(subj);
      }
    }
    if (duplicates > 0) {
      issues.push({
        row: rowNum,
        source: 'students',
        message: `Removed ${duplicates} duplicate subject(s) for ${studentId}.`,
        severity: 'warning',
      });
    }
    if (beforeSize > 0) {
      issues.push({
        row: rowNum,
        source: 'students',
        message: `Merged duplicate StudentID ${studentId} enrollment rows.`,
        severity: 'warning',
      });
    }
    studentMap.set(studentId, uniqueSet);
  }

  const students: StudentEnrollment[] = Array.from(studentMap.entries()).map(([studentId, set]) => ({
    studentId,
    subjects: Array.from(set),
  }));

  return { students, issues };
}

export function parseRoomsCSV(csvText: string): {
  rooms: ExamRoom[];
  issues: ValidationIssue[];
} {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const issues: ValidationIssue[] = [];
  const rooms: ExamRoom[] = [];
  const seen = new Set<string>();

  if (lines.length === 0) return { rooms, issues };

  const headerParts = splitCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, ''));
  const hasHeader = headerParts.includes('room') || headerParts.includes('name') || headerParts.includes('capacity');
  const startIdx = hasHeader ? 1 : 0;

  for (let i = startIdx; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const rowNum = i + 1;
    if (cols.length < 2 || !cols[0]) {
      issues.push({
        row: rowNum,
        source: 'rooms',
        message: `Row ${rowNum} skipped (expected Room, Benches, SeatsPerBench, Capacity).`,
        severity: 'warning',
      });
      continue;
    }

    const name = cols[0].trim();
    if (seen.has(name)) {
      issues.push({
        row: rowNum,
        source: 'rooms',
        message: `Duplicate room ${name} skipped.`,
        severity: 'warning',
      });
      continue;
    }

    let benches = 10;
    let seatsPerBench = 2;
    let capacity = 20;

    if (cols.length === 2) {
      capacity = Math.max(1, parseInt(cols[1], 10) || 20);
      seatsPerBench = 2;
      benches = Math.ceil(capacity / seatsPerBench);
    } else if (cols.length === 3) {
      benches = Math.max(1, parseInt(cols[1], 10) || 10);
      seatsPerBench = Math.max(1, parseInt(cols[2], 10) || 2);
      capacity = benches * seatsPerBench;
    } else {
      benches = Math.max(1, parseInt(cols[1], 10) || 10);
      seatsPerBench = Math.max(1, parseInt(cols[2], 10) || 2);
      const parsedCap = parseInt(cols[3], 10);
      capacity = parsedCap > 0 ? Math.min(parsedCap, benches * seatsPerBench) : benches * seatsPerBench;
    }

    seen.add(name);
    rooms.push({ name, benches, seatsPerBench, capacity });
  }

  return { rooms, issues };
}

export function parseTeachersCSV(csvText: string): {
  teachers: Teacher[];
  issues: ValidationIssue[];
} {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const issues: ValidationIssue[] = [];
  const teachers: Teacher[] = [];
  const seen = new Set<string>();

  if (lines.length === 0) return { teachers, issues };

  const headerParts = splitCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, ''));
  const hasHeader = headerParts.includes('teacherid') || headerParts.includes('name');
  const startIdx = hasHeader ? 1 : 0;

  for (let i = startIdx; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const rowNum = i + 1;
    if (cols.length < 4 || !cols[0] || !cols[1]) {
      issues.push({
        row: rowNum,
        source: 'teachers',
        message: `Row ${rowNum} skipped (expected TeacherID, Name, Department, MaxDuties).`,
        severity: 'warning',
      });
      continue;
    }
    const teacherId = cols[0].trim();
    if (seen.has(teacherId)) {
      issues.push({
        row: rowNum,
        source: 'teachers',
        message: `Duplicate TeacherID ${teacherId} skipped.`,
        severity: 'warning',
      });
      continue;
    }
    seen.add(teacherId);
    teachers.push({
      teacherId,
      name: cols[1].trim(),
      department: cols[2].trim() || 'General',
      maxDuties: Math.max(1, parseInt(cols[3], 10) || 2),
    });
  }

  return { teachers, issues };
}

export const SAMPLE_ENROLLMENT_CSV = `StudentID,Subjects
S001,DAA; DBMS; AI
S002,DBMS; TOC
S003,AI; DAA
S004,OS; CN; DAA
S005,AI; TOC; OS`;

export const SAMPLE_ROOMS_CSV = `Room,Benches,SeatsPerBench,Capacity
A101,10,2,20
A102,9,2,18
B201,8,2,16
C301,6,2,12`;

export const SAMPLE_TEACHERS_CSV = `TeacherID,Name,Department,MaxDuties
T01,Dr. Ananya Rao,CSE,3
T02,Prof. Vikram Menon,CSE,3
T03,Dr. Meera Iyer,AI & DS,3
T04,Prof. Rohan Kulkarni,IT,3`;
