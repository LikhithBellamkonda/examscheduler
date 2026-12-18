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
    id: 'cs-tracks',
    name: 'CS Tracks & Electives',
    summary: '22 students · 8 subjects · 7 sparse edges (25%)',
    config: {
      examDays: 4,
      slotsPerDay: 2,
      minStudyGap: 1,
      enforceStudyGap: true,
      slotNames: ['Morning', 'Afternoon', 'Evening'],
    },
    // Sparse tree-like graph: DAA-OS-CN-SEC, DBMS-AI-ML-NLP, and DAA-DBMS (7 edges / 28)
    students: [
      { studentId: 'S001', subjects: ['DAA', 'OS'] },
      { studentId: 'S002', subjects: ['DAA', 'OS'] },
      { studentId: 'S003', subjects: ['DAA', 'OS'] },
      { studentId: 'S004', subjects: ['OS', 'CN'] },
      { studentId: 'S005', subjects: ['OS', 'CN'] },
      { studentId: 'S006', subjects: ['OS', 'CN'] },
      { studentId: 'S007', subjects: ['CN', 'SEC'] },
      { studentId: 'S008', subjects: ['CN', 'SEC'] },
      { studentId: 'S009', subjects: ['CN', 'SEC'] },
      { studentId: 'S010', subjects: ['DAA', 'DBMS'] },
      { studentId: 'S011', subjects: ['DAA', 'DBMS'] },
      { studentId: 'S012', subjects: ['DBMS', 'AI'] },
      { studentId: 'S013', subjects: ['DBMS', 'AI'] },
      { studentId: 'S014', subjects: ['DBMS', 'AI'] },
      { studentId: 'S015', subjects: ['AI', 'ML'] },
      { studentId: 'S016', subjects: ['AI', 'ML'] },
      { studentId: 'S017', subjects: ['AI', 'ML'] },
      { studentId: 'S018', subjects: ['ML', 'NLP'] },
      { studentId: 'S019', subjects: ['ML', 'NLP'] },
      { studentId: 'S020', subjects: ['ML', 'NLP'] },
      { studentId: 'S021', subjects: ['DAA', 'OS'] },
      { studentId: 'S022', subjects: ['DBMS', 'AI'] },
    ],
    rooms: [
      { name: 'A101', benches: 5, seatsPerBench: 2, capacity: 10 },
      { name: 'A102', benches: 4, seatsPerBench: 2, capacity: 8 },
      { name: 'B201', benches: 4, seatsPerBench: 2, capacity: 8 },
      { name: 'C301', benches: 3, seatsPerBench: 2, capacity: 6 },
    ],
    teachers: [
      { teacherId: 'T01', name: 'Dr. Ananya Rao', department: 'CSE', maxDuties: 3 },
      { teacherId: 'T02', name: 'Prof. Vikram Menon', department: 'Systems', maxDuties: 3 },
      { teacherId: 'T03', name: 'Dr. Meera Iyer', department: 'AI & DS', maxDuties: 3 },
      { teacherId: 'T04', name: 'Prof. Rohan Kulkarni', department: 'IT', maxDuties: 3 },
      { teacherId: 'T05', name: 'Dr. Kavita Nair', department: 'CSE', maxDuties: 2 },
    ],
  },
  {
    id: 'prd-minimal',
    name: 'Compact Path Demo',
    summary: '6 students · 4 subjects · 3 edges (50%)',
    config: {
      examDays: 2,
      slotsPerDay: 2,
      minStudyGap: 0,
      enforceStudyGap: false,
      slotNames: ['Morning', 'Afternoon', 'Evening'],
    },
    // Simple 3-edge path: DAA - DBMS - TOC - AI
    students: [
      { studentId: 'S001', subjects: ['DAA', 'DBMS'] },
      { studentId: 'S002', subjects: ['DBMS', 'TOC'] },
      { studentId: 'S003', subjects: ['TOC', 'AI'] },
      { studentId: 'S004', subjects: ['DAA', 'DBMS'] },
      { studentId: 'S005', subjects: ['DBMS', 'TOC'] },
      { studentId: 'S006', subjects: ['TOC', 'AI'] },
    ],
    rooms: [
      { name: 'A101', benches: 3, seatsPerBench: 2, capacity: 6 },
      { name: 'A102', benches: 2, seatsPerBench: 2, capacity: 4 },
    ],
    teachers: [
      { teacherId: 'T01', name: 'Dr. Sharma', department: 'CSE', maxDuties: 2 },
      { teacherId: 'T02', name: 'Prof. Patel', department: 'CSE', maxDuties: 2 },
      { teacherId: 'T03', name: 'Dr. Gupta', department: 'IT', maxDuties: 2 },
    ],
  },
  {
    id: 'multi-dept',
    name: 'Multi-Dept Engineering',
    summary: '26 students · 11 subjects · 10 edges (18%)',
    config: {
      examDays: 4,
      slotsPerDay: 2,
      minStudyGap: 1,
      enforceStudyGap: true,
      slotNames: ['Morning', 'Afternoon', 'Evening'],
    },
    // 3 dept chains lightly bridged via MATH and ETH -> 10 edges / 55 possible (18% density)
    students: [
      { studentId: 'S101', subjects: ['DS', 'ALG'] },
      { studentId: 'S102', subjects: ['DS', 'ALG'] },
      { studentId: 'S103', subjects: ['ALG', 'DB'] },
      { studentId: 'S104', subjects: ['ALG', 'DB'] },
      { studentId: 'S105', subjects: ['ALG', 'MATH'] },
      { studentId: 'S106', subjects: ['DS', 'ALG'] },
      { studentId: 'S107', subjects: ['ALG', 'DB'] },
      { studentId: 'S108', subjects: ['SIG', 'VLSI'] },
      { studentId: 'S109', subjects: ['SIG', 'VLSI'] },
      { studentId: 'S110', subjects: ['VLSI', 'EMB'] },
      { studentId: 'S111', subjects: ['VLSI', 'EMB'] },
      { studentId: 'S112', subjects: ['SIG', 'MATH'] },
      { studentId: 'S113', subjects: ['EMB', 'ETH'] },
      { studentId: 'S114', subjects: ['SIG', 'VLSI'] },
      { studentId: 'S115', subjects: ['VLSI', 'EMB'] },
      { studentId: 'S116', subjects: ['THERM', 'CAD'] },
      { studentId: 'S117', subjects: ['THERM', 'CAD'] },
      { studentId: 'S118', subjects: ['CAD', 'FLUID'] },
      { studentId: 'S119', subjects: ['CAD', 'FLUID'] },
      { studentId: 'S120', subjects: ['CAD', 'ETH'] },
      { studentId: 'S121', subjects: ['THERM', 'CAD'] },
      { studentId: 'S122', subjects: ['CAD', 'FLUID'] },
      { studentId: 'S123', subjects: ['ALG', 'MATH'] },
      { studentId: 'S124', subjects: ['SIG', 'MATH'] },
      { studentId: 'S125', subjects: ['EMB', 'ETH'] },
      { studentId: 'S126', subjects: ['CAD', 'ETH'] },
    ],
    rooms: [
      { name: 'H101', benches: 5, seatsPerBench: 2, capacity: 10 },
      { name: 'H102', benches: 4, seatsPerBench: 2, capacity: 8 },
      { name: 'L204', benches: 4, seatsPerBench: 2, capacity: 8 },
      { name: 'S105', benches: 3, seatsPerBench: 2, capacity: 6 },
    ],
    teachers: [
      { teacherId: 'T11', name: 'Dr. Elena Vance', department: 'Mathematics', maxDuties: 3 },
      { teacherId: 'T12', name: 'Prof. Marcus Cole', department: 'ECE', maxDuties: 3 },
      { teacherId: 'T13', name: 'Dr. Priya Singh', department: 'Computer Sci', maxDuties: 3 },
      { teacherId: 'T14', name: 'Prof. David Kim', department: 'Mechanical', maxDuties: 3 },
      { teacherId: 'T15', name: 'Dr. Hannah Brooks', department: 'Humanities', maxDuties: 2 },
      { teacherId: 'T16', name: 'Prof. Arjun Desai', department: 'CSE', maxDuties: 2 },
    ],
  },
  {
    id: 'semester-split',
    name: 'Odd & Even Semesters',
    summary: '20 students · 8 subjects · 7 edges (25%)',
    config: {
      examDays: 3,
      slotsPerDay: 2,
      minStudyGap: 1,
      enforceStudyGap: true,
      slotNames: ['Morning', 'Afternoon', 'Evening'],
    },
    // Sem 3 path (MATH3-OOP-DLD-DSA) + Sem 5 path (OS5-CN5-DBMS5-SE5) + 1 bridge (DSA-DBMS5)
    students: [
      { studentId: 'S301', subjects: ['MATH3', 'OOP'] },
      { studentId: 'S302', subjects: ['MATH3', 'OOP'] },
      { studentId: 'S303', subjects: ['OOP', 'DLD'] },
      { studentId: 'S304', subjects: ['OOP', 'DLD'] },
      { studentId: 'S305', subjects: ['DLD', 'DSA'] },
      { studentId: 'S306', subjects: ['DLD', 'DSA'] },
      { studentId: 'S307', subjects: ['MATH3', 'OOP'] },
      { studentId: 'S308', subjects: ['OOP', 'DLD'] },
      { studentId: 'S309', subjects: ['DLD', 'DSA'] },
      { studentId: 'S310', subjects: ['DSA', 'DBMS5'] },
      { studentId: 'S501', subjects: ['OS5', 'CN5'] },
      { studentId: 'S502', subjects: ['OS5', 'CN5'] },
      { studentId: 'S503', subjects: ['CN5', 'DBMS5'] },
      { studentId: 'S504', subjects: ['CN5', 'DBMS5'] },
      { studentId: 'S505', subjects: ['DBMS5', 'SE5'] },
      { studentId: 'S506', subjects: ['DBMS5', 'SE5'] },
      { studentId: 'S507', subjects: ['OS5', 'CN5'] },
      { studentId: 'S508', subjects: ['CN5', 'DBMS5'] },
      { studentId: 'S509', subjects: ['DBMS5', 'SE5'] },
      { studentId: 'S510', subjects: ['OS5', 'CN5'] },
    ],
    rooms: [
      { name: 'N101', benches: 5, seatsPerBench: 2, capacity: 10 },
      { name: 'N102', benches: 4, seatsPerBench: 2, capacity: 8 },
      { name: 'N201', benches: 3, seatsPerBench: 2, capacity: 6 },
    ],
    teachers: [
      { teacherId: 'T41', name: 'Dr. Ashwin Nair', department: 'CSE', maxDuties: 3 },
      { teacherId: 'T42', name: 'Prof. Rekha Menon', department: 'CSE', maxDuties: 3 },
      { teacherId: 'T43', name: 'Dr. Tarun Verma', department: 'ECE', maxDuties: 3 },
      { teacherId: 'T44', name: 'Prof. Neha Joshi', department: 'Math', maxDuties: 3 },
    ],
  },
  {
    id: 'elective-clusters',
    name: 'University Electives Hub',
    summary: '24 students · 9 subjects · 9 edges (25%)',
    config: {
      examDays: 4,
      slotsPerDay: 2,
      minStudyGap: 1,
      enforceStudyGap: true,
      slotNames: ['Morning', 'Afternoon', 'Evening'],
    },
    // Hub-and-branch sparse tree: GEN branches to ECON-FIN-MKT, BIO-CHEM-PHYS, HIST-PHIL + FIN-HIST
    students: [
      { studentId: 'S401', subjects: ['GEN', 'ECON'] },
      { studentId: 'S402', subjects: ['GEN', 'ECON'] },
      { studentId: 'S403', subjects: ['ECON', 'FIN'] },
      { studentId: 'S404', subjects: ['ECON', 'FIN'] },
      { studentId: 'S405', subjects: ['FIN', 'MKT'] },
      { studentId: 'S406', subjects: ['FIN', 'MKT'] },
      { studentId: 'S407', subjects: ['GEN', 'BIO'] },
      { studentId: 'S408', subjects: ['GEN', 'BIO'] },
      { studentId: 'S409', subjects: ['BIO', 'CHEM'] },
      { studentId: 'S410', subjects: ['BIO', 'CHEM'] },
      { studentId: 'S411', subjects: ['CHEM', 'PHYS'] },
      { studentId: 'S412', subjects: ['CHEM', 'PHYS'] },
      { studentId: 'S413', subjects: ['GEN', 'HIST'] },
      { studentId: 'S414', subjects: ['GEN', 'HIST'] },
      { studentId: 'S415', subjects: ['HIST', 'PHIL'] },
      { studentId: 'S416', subjects: ['HIST', 'PHIL'] },
      { studentId: 'S417', subjects: ['FIN', 'HIST'] },
      { studentId: 'S418', subjects: ['GEN', 'ECON'] },
      { studentId: 'S419', subjects: ['ECON', 'FIN'] },
      { studentId: 'S420', subjects: ['BIO', 'CHEM'] },
      { studentId: 'S421', subjects: ['CHEM', 'PHYS'] },
      { studentId: 'S422', subjects: ['HIST', 'PHIL'] },
      { studentId: 'S423', subjects: ['FIN', 'MKT'] },
      { studentId: 'S424', subjects: ['GEN', 'BIO'] },
    ],
    rooms: [
      { name: 'LH-A', benches: 6, seatsPerBench: 2, capacity: 12 },
      { name: 'LH-B', benches: 5, seatsPerBench: 2, capacity: 10 },
      { name: 'CR-12', benches: 4, seatsPerBench: 2, capacity: 8 },
      { name: 'CR-14', benches: 3, seatsPerBench: 2, capacity: 6 },
    ],
    teachers: [
      { teacherId: 'T51', name: 'Dr. Grace Lin', department: 'Finance', maxDuties: 3 },
      { teacherId: 'T52', name: 'Prof. Omar Farooq', department: 'Economics', maxDuties: 3 },
      { teacherId: 'T53', name: 'Dr. Claire Bennett', department: 'History', maxDuties: 3 },
      { teacherId: 'T54', name: 'Prof. Ravi Verma', department: 'Biology', maxDuties: 2 },
      { teacherId: 'T55', name: 'Dr. Sonia Mehta', department: 'Physics', maxDuties: 2 },
    ],
  },
  {
    id: 'tight-capacity',
    name: 'Tight Rooms & Stress Test',
    summary: '18 students · 7 subjects · 7 edges (33%)',
    config: {
      examDays: 3,
      slotsPerDay: 2,
      minStudyGap: 1,
      enforceStudyGap: true,
      slotNames: ['Morning', 'Afternoon', 'Evening'],
    },
    // Sparse 7-node graph paired with tight small rooms & strict teacher max duties
    students: [
      { studentId: 'S201', subjects: ['ALGO', 'SYS'] },
      { studentId: 'S202', subjects: ['ALGO', 'SYS'] },
      { studentId: 'S203', subjects: ['SYS', 'NET'] },
      { studentId: 'S204', subjects: ['SYS', 'NET'] },
      { studentId: 'S205', subjects: ['NET', 'SEC'] },
      { studentId: 'S206', subjects: ['NET', 'SEC'] },
      { studentId: 'S207', subjects: ['ALGO', 'DB2'] },
      { studentId: 'S208', subjects: ['ALGO', 'DB2'] },
      { studentId: 'S209', subjects: ['DB2', 'CLOUD'] },
      { studentId: 'S210', subjects: ['DB2', 'CLOUD'] },
      { studentId: 'S211', subjects: ['CLOUD', 'HCI'] },
      { studentId: 'S212', subjects: ['CLOUD', 'HCI'] },
      { studentId: 'S213', subjects: ['SEC', 'HCI'] },
      { studentId: 'S214', subjects: ['ALGO', 'SYS'] },
      { studentId: 'S215', subjects: ['ALGO', 'DB2'] },
      { studentId: 'S216', subjects: ['SYS', 'NET'] },
      { studentId: 'S217', subjects: ['DB2', 'CLOUD'] },
      { studentId: 'S218', subjects: ['ALGO', 'SYS'] },
    ],
    rooms: [
      { name: 'R101', benches: 4, seatsPerBench: 2, capacity: 8 },
      { name: 'R102', benches: 3, seatsPerBench: 2, capacity: 6 },
    ],
    teachers: [
      { teacherId: 'T21', name: 'Dr. Nina Kapoor', department: 'Systems', maxDuties: 3 },
      { teacherId: 'T22', name: 'Prof. Leo Alvarez', department: 'Security', maxDuties: 2 },
      { teacherId: 'T23', name: 'Dr. Samira Haddad', department: 'Networks', maxDuties: 2 },
    ],
  },
  {
    id: 'three-slot-large',
    name: '3-Slot Business School',
    summary: '27 students · 9 subjects · 9 edges (25%)',
    config: {
      examDays: 3,
      slotsPerDay: 3,
      minStudyGap: 1,
      enforceStudyGap: true,
      slotNames: ['Morning', 'Afternoon', 'Evening'],
    },
    // 3 major chains + 3 light bridges = 9 edges out of 36 (25% density)
    students: [
      { studentId: 'S601', subjects: ['FIN', 'ACC'] },
      { studentId: 'S602', subjects: ['FIN', 'ACC'] },
      { studentId: 'S603', subjects: ['ACC', 'STAT'] },
      { studentId: 'S604', subjects: ['ACC', 'STAT'] },
      { studentId: 'S605', subjects: ['FIN', 'ACC'] },
      { studentId: 'S606', subjects: ['ACC', 'STAT'] },
      { studentId: 'S607', subjects: ['OPS', 'DATA'] },
      { studentId: 'S608', subjects: ['OPS', 'DATA'] },
      { studentId: 'S609', subjects: ['DATA', 'MKT'] },
      { studentId: 'S610', subjects: ['DATA', 'MKT'] },
      { studentId: 'S611', subjects: ['OPS', 'DATA'] },
      { studentId: 'S612', subjects: ['DATA', 'MKT'] },
      { studentId: 'S613', subjects: ['LAW', 'ETH'] },
      { studentId: 'S614', subjects: ['LAW', 'ETH'] },
      { studentId: 'S615', subjects: ['ETH', 'ECON'] },
      { studentId: 'S616', subjects: ['ETH', 'ECON'] },
      { studentId: 'S617', subjects: ['LAW', 'ETH'] },
      { studentId: 'S618', subjects: ['ETH', 'ECON'] },
      { studentId: 'S619', subjects: ['STAT', 'DATA'] },
      { studentId: 'S620', subjects: ['MKT', 'LAW'] },
      { studentId: 'S621', subjects: ['ECON', 'FIN'] },
      { studentId: 'S622', subjects: ['FIN', 'ACC'] },
      { studentId: 'S623', subjects: ['OPS', 'DATA'] },
      { studentId: 'S624', subjects: ['LAW', 'ETH'] },
      { studentId: 'S625', subjects: ['ACC', 'STAT'] },
      { studentId: 'S626', subjects: ['DATA', 'MKT'] },
      { studentId: 'S627', subjects: ['ETH', 'ECON'] },
    ],
    rooms: [
      { name: 'AUD-1', benches: 5, seatsPerBench: 3, capacity: 15 },
      { name: 'LH-201', benches: 5, seatsPerBench: 2, capacity: 10 },
      { name: 'LH-202', benches: 4, seatsPerBench: 2, capacity: 8 },
    ],
    teachers: [
      { teacherId: 'T31', name: 'Prof. Grace Lin', department: 'Finance', maxDuties: 2 },
      { teacherId: 'T32', name: 'Dr. Omar Farooq', department: 'Economics', maxDuties: 2 },
      { teacherId: 'T33', name: 'Prof. Claire Bennett', department: 'Law', maxDuties: 2 },
      { teacherId: 'T34', name: 'Dr. Ravi Verma', department: 'Analytics', maxDuties: 2 },
      { teacherId: 'T35', name: 'Prof. Sonia Mehta', department: 'Marketing', maxDuties: 2 },
    ],
  },
  {
    id: 'linear-chain',
    name: 'Disconnected Components',
    summary: '14 students · 7 subjects · 5 edges (24%)',
    config: {
      examDays: 3,
      slotsPerDay: 2,
      minStudyGap: 1,
      enforceStudyGap: true,
      slotNames: ['Morning', 'Afternoon', 'Evening'],
    },
    // Two separate paths: SUB1-SUB2-SUB3-SUB4 and SUB5-SUB6-SUB7 (only 5 edges / 21)
    students: [
      { studentId: 'S701', subjects: ['SUB1', 'SUB2'] },
      { studentId: 'S702', subjects: ['SUB1', 'SUB2'] },
      { studentId: 'S703', subjects: ['SUB2', 'SUB3'] },
      { studentId: 'S704', subjects: ['SUB2', 'SUB3'] },
      { studentId: 'S705', subjects: ['SUB3', 'SUB4'] },
      { studentId: 'S706', subjects: ['SUB3', 'SUB4'] },
      { studentId: 'S707', subjects: ['SUB5', 'SUB6'] },
      { studentId: 'S708', subjects: ['SUB5', 'SUB6'] },
      { studentId: 'S709', subjects: ['SUB6', 'SUB7'] },
      { studentId: 'S710', subjects: ['SUB6', 'SUB7'] },
      { studentId: 'S711', subjects: ['SUB1', 'SUB2'] },
      { studentId: 'S712', subjects: ['SUB3', 'SUB4'] },
      { studentId: 'S713', subjects: ['SUB5', 'SUB6'] },
      { studentId: 'S714', subjects: ['SUB6', 'SUB7'] },
    ],
    rooms: [
      { name: 'C101', benches: 4, seatsPerBench: 2, capacity: 8 },
      { name: 'C102', benches: 3, seatsPerBench: 2, capacity: 6 },
      { name: 'C103', benches: 3, seatsPerBench: 2, capacity: 6 },
    ],
    teachers: [
      { teacherId: 'T71', name: 'Dr. Kiran Rao', department: 'Core', maxDuties: 3 },
      { teacherId: 'T72', name: 'Prof. Maya Sen', department: 'Core', maxDuties: 3 },
      { teacherId: 'T73', name: 'Dr. Vikram Das', department: 'Core', maxDuties: 3 },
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
S001,DAA; OS
S002,OS; CN
S003,CN; SEC
S004,DBMS; AI`;

export const SAMPLE_ROOMS_CSV = `Room,Benches,SeatsPerBench,Capacity
A101,5,2,10
A102,4,2,8
B201,4,2,8
C301,3,2,6`;

export const SAMPLE_TEACHERS_CSV = `TeacherID,Name,Department,MaxDuties
T01,Dr. Ananya Rao,CSE,3
T02,Prof. Vikram Menon,Systems,3
T03,Dr. Meera Iyer,AI & DS,3
T04,Prof. Rohan Kulkarni,IT,3`;
