import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CalendarClock,
  Check,
  Download,
  FileSpreadsheet,
  GraduationCap,
  Pencil,
  Play,
  Plus,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  DATASET_PRESETS,
  parseEnrollmentCSV,
  parseRoomsCSV,
  parseTeachersCSV,
  roomsToCSV,
  SAMPLE_ENROLLMENT_CSV,
  SAMPLE_ROOMS_CSV,
  SAMPLE_TEACHERS_CSV,
  studentsToCSV,
  teachersToCSV,
} from '../data/presets';
import {
  ExamRoom,
  SchedulerConfig,
  StudentEnrollment,
  Teacher,
  ValidationIssue,
} from '../types/scheduler';

interface InputsViewProps {
  students: StudentEnrollment[];
  rooms: ExamRoom[];
  teachers: Teacher[];
  config: SchedulerConfig;
  activePresetId: string;
  onUpdateStudents: (students: StudentEnrollment[]) => void;
  onUpdateRooms: (rooms: ExamRoom[]) => void;
  onUpdateTeachers: (teachers: Teacher[]) => void;
  onUpdateConfig: (config: SchedulerConfig) => void;
  onLoadPreset: (presetId: string) => void;
  onRunAndViewTrace: () => void;
}

type InputTab = 'students' | 'rooms' | 'teachers' | 'config';

const TEMPLATE_ACCENTS = [
  { top: 'bg-sky-500', soft: 'bg-sky-50/70 border-sky-300', btn: 'text-sky-700 border-sky-200 hover:bg-sky-100' },
  { top: 'bg-emerald-500', soft: 'bg-emerald-50/70 border-emerald-300', btn: 'text-emerald-700 border-emerald-200 hover:bg-emerald-100' },
  { top: 'bg-indigo-500', soft: 'bg-indigo-50/70 border-indigo-300', btn: 'text-indigo-700 border-indigo-200 hover:bg-indigo-100' },
  { top: 'bg-amber-500', soft: 'bg-amber-50/70 border-amber-300', btn: 'text-amber-700 border-amber-200 hover:bg-amber-100' },
  { top: 'bg-teal-500', soft: 'bg-teal-50/70 border-teal-300', btn: 'text-teal-700 border-teal-200 hover:bg-teal-100' },
  { top: 'bg-rose-500', soft: 'bg-rose-50/70 border-rose-300', btn: 'text-rose-700 border-rose-200 hover:bg-rose-100' },
  { top: 'bg-blue-600', soft: 'bg-blue-50/70 border-blue-300', btn: 'text-blue-700 border-blue-200 hover:bg-blue-100' },
  { top: 'bg-cyan-500', soft: 'bg-cyan-50/70 border-cyan-300', btn: 'text-cyan-700 border-cyan-200 hover:bg-cyan-100' },
];

const BAR_COLORS = [
  'bg-sky-500',
  'bg-blue-600',
  'bg-emerald-500',
  'bg-teal-500',
  'bg-amber-500',
  'bg-indigo-500',
  'bg-rose-500',
  'bg-cyan-500',
];

function triggerDownloadText(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const InputsView: React.FC<InputsViewProps> = ({
  students,
  rooms,
  teachers,
  config,
  activePresetId,
  onUpdateStudents,
  onUpdateRooms,
  onUpdateTeachers,
  onUpdateConfig,
  onLoadPreset,
  onRunAndViewTrace,
}) => {
  const [activeTab, setActiveTab] = useState<InputTab>('students');
  const [issues, setIssues] = useState<ValidationIssue[]>([]);
  const [showBulkEditor, setShowBulkEditor] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const [newStudentId, setNewStudentId] = useState('');
  const [newStudentSubjects, setNewStudentSubjects] = useState('');

  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomBenches, setNewRoomBenches] = useState('8');
  const [newRoomSeatsPerBench, setNewRoomSeatsPerBench] = useState('2');
  const [newRoomCapacity, setNewRoomCapacity] = useState('16');

  const [newTeacherId, setNewTeacherId] = useState('');
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherDept, setNewTeacherDept] = useState('');
  const [newTeacherMax, setNewTeacherMax] = useState('3');

  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editStudentSubjects, setEditStudentSubjects] = useState('');

  const [editingRoomName, setEditingRoomName] = useState<string | null>(null);
  const [editRoomBenches, setEditRoomBenches] = useState('');
  const [editRoomSeatsPerBench, setEditRoomSeatsPerBench] = useState('');
  const [editRoomCapacity, setEditRoomCapacity] = useState('');

  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [editTeacherName, setEditTeacherName] = useState('');
  const [editTeacherDept, setEditTeacherDept] = useState('');
  const [editTeacherMax, setEditTeacherMax] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const subjectCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of students) {
      for (const subj of s.subjects) {
        map.set(subj, (map.get(subj) ?? 0) + 1);
      }
    }
    return Array.from(map.entries())
      .map(([subject, count]) => ({ subject, count }))
      .sort((a, b) => b.count - a.count || a.subject.localeCompare(b.subject));
  }, [students]);

  const totalRoomCapacity = useMemo(
    () => rooms.reduce((sum, r) => sum + r.capacity, 0),
    [rooms]
  );

  const totalMaxDuties = useMemo(
    () => teachers.reduce((sum, t) => sum + t.maxDuties, 0),
    [teachers]
  );

  const handleCsvTextImport = (rawText: string, target: InputTab) => {
    if (target === 'students') {
      const parsed = parseEnrollmentCSV(rawText);
      setIssues(parsed.issues);
      if (parsed.students.length > 0) {
        onUpdateStudents(parsed.students);
      }
    } else if (target === 'rooms') {
      const parsed = parseRoomsCSV(rawText);
      setIssues(parsed.issues);
      if (parsed.rooms.length > 0) {
        onUpdateRooms(parsed.rooms);
      }
    } else if (target === 'teachers') {
      const parsed = parseTeachersCSV(rawText);
      setIssues(parsed.issues);
      if (parsed.teachers.length > 0) {
        onUpdateTeachers(parsed.teachers);
      }
    }
    setShowBulkEditor(false);
    setBulkText('');
  };

  const openBulkEditor = () => {
    if (showBulkEditor) {
      setShowBulkEditor(false);
      return;
    }
    if (activeTab === 'students') {
      setBulkText(studentsToCSV(students));
    } else if (activeTab === 'rooms') {
      setBulkText(roomsToCSV(rooms));
    } else if (activeTab === 'teachers') {
      setBulkText(teachersToCSV(teachers));
    }
    setShowBulkEditor(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      handleCsvTextImport(text, activeTab);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const id = newStudentId.trim();
    const subjs = Array.from(
      new Set(
        newStudentSubjects
          .split(/[;,]/)
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
      )
    );
    if (!id || subjs.length === 0) return;
    const existingIdx = students.findIndex(
      (s) => s.studentId.toLowerCase() === id.toLowerCase()
    );
    if (existingIdx >= 0) {
      const updated = [...students];
      updated[existingIdx] = {
        studentId: updated[existingIdx].studentId,
        subjects: Array.from(new Set([...updated[existingIdx].subjects, ...subjs])),
      };
      onUpdateStudents(updated);
    } else {
      onUpdateStudents([...students, { studentId: id, subjects: subjs }]);
    }
    setNewStudentId('');
    setNewStudentSubjects('');
  };

  const saveStudentEdit = (studentId: string) => {
    const subjs = Array.from(
      new Set(
        editStudentSubjects
          .split(/[;,]/)
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
      )
    );
    if (subjs.length === 0) return;
    onUpdateStudents(
      students.map((s) => (s.studentId === studentId ? { ...s, subjects: subjs } : s))
    );
    setEditingStudentId(null);
  };

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newRoomName.trim();
    if (!name) return;
    const benches = Math.max(1, parseInt(newRoomBenches, 10) || 1);
    const seatsPerBench = Math.max(1, parseInt(newRoomSeatsPerBench, 10) || 1);
    const maxSeats = benches * seatsPerBench;
    const capInput = parseInt(newRoomCapacity, 10) || maxSeats;
    const capacity = Math.min(maxSeats, Math.max(1, capInput));
    const filtered = rooms.filter((r) => r.name.toLowerCase() !== name.toLowerCase());
    onUpdateRooms([...filtered, { name, benches, seatsPerBench, capacity }]);
    setNewRoomName('');
  };

  const saveRoomEdit = (roomName: string) => {
    const benches = Math.max(1, parseInt(editRoomBenches, 10) || 1);
    const seatsPerBench = Math.max(1, parseInt(editRoomSeatsPerBench, 10) || 1);
    const maxSeats = benches * seatsPerBench;
    const capInput = parseInt(editRoomCapacity, 10) || maxSeats;
    const capacity = Math.min(maxSeats, Math.max(1, capInput));
    onUpdateRooms(
      rooms.map((r) =>
        r.name === roomName ? { ...r, benches, seatsPerBench, capacity } : r
      )
    );
    setEditingRoomName(null);
  };

  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const id = newTeacherId.trim();
    const name = newTeacherName.trim();
    if (!id || !name) return;
    const dept = newTeacherDept.trim() || 'General';
    const maxDuties = Math.max(1, parseInt(newTeacherMax, 10) || 2);
    const filtered = teachers.filter((t) => t.teacherId.toLowerCase() !== id.toLowerCase());
    onUpdateTeachers([
      ...filtered,
      { teacherId: id, name, department: dept, maxDuties },
    ]);
    setNewTeacherId('');
    setNewTeacherName('');
    setNewTeacherDept('');
  };

  const saveTeacherEdit = (teacherId: string) => {
    const name = editTeacherName.trim();
    if (!name) return;
    const department = editTeacherDept.trim() || 'General';
    const maxDuties = Math.max(1, parseInt(editTeacherMax, 10) || 1);
    onUpdateTeachers(
      teachers.map((t) =>
        t.teacherId === teacherId ? { ...t, name, department, maxDuties } : t
      )
    );
    setEditingTeacherId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-sky-200/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Examination Input Data & Templates
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pick a ready-to-run template below or customize students, rooms, invigilators, and slot rules via inline editing or CSV.
          </p>
        </div>

        <button
          type="button"
          onClick={onRunAndViewTrace}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-sky-500 rounded-lg hover:from-blue-700 hover:to-sky-600 shadow-xs transition-all whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          <Play className="w-3.5 h-3.5" />
          Run & View Trace
        </button>
      </div>

      {/* Ready-to-Run Templates Grid */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-700">
            Ready-to-Run Templates ({DATASET_PRESETS.length})
          </h2>
          {activePresetId === 'custom' && (
            <span className="text-xs text-blue-700 font-semibold">
              Custom modified dataset active
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {DATASET_PRESETS.map((preset, idx) => {
            const isSelected = activePresetId === preset.id;
            const accent = TEMPLATE_ACCENTS[idx % TEMPLATE_ACCENTS.length];
            return (
              <div
                key={preset.id}
                className={`rounded-xl border overflow-hidden flex flex-col justify-between transition-all ${
                  isSelected
                    ? `${accent.soft} shadow-xs`
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className={`h-1.5 w-full ${accent.top}`} />
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      {preset.name}
                    </div>
                    <div className="mt-1 text-xs text-slate-600 leading-snug">
                      {preset.summary}
                    </div>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIssues([]);
                        setShowBulkEditor(false);
                        onLoadPreset(preset.id);
                      }}
                      className={`text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'text-blue-700'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      {isSelected ? 'Active' : 'Load'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIssues([]);
                        setShowBulkEditor(false);
                        onLoadPreset(preset.id);
                        onRunAndViewTrace();
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-white border rounded-md transition-colors ${accent.btn}`}
                    >
                      <Play className="w-3 h-3" />
                      Run
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Vibrant KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-sky-200/80 rounded-xl p-4 flex items-start justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Enrolled Students</div>
            <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
              {students.length}
            </div>
            <div className="text-xs text-sky-700 font-medium tabular-nums">
              {subjectCounts.length} unique subjects
            </div>
          </div>
          <div className="p-2 rounded-lg bg-sky-100 text-sky-600">
            <GraduationCap className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-emerald-200/80 rounded-xl p-4 flex items-start justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Examination Rooms</div>
            <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
              {rooms.length}
            </div>
            <div className="text-xs text-emerald-700 font-medium tabular-nums">
              {totalRoomCapacity} total seats
            </div>
          </div>
          <div className="p-2 rounded-lg bg-emerald-100 text-emerald-600">
            <Building2 className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-amber-200/80 rounded-xl p-4 flex items-start justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Invigilators</div>
            <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
              {teachers.length}
            </div>
            <div className="text-xs text-amber-700 font-medium tabular-nums">
              {totalMaxDuties} max duty slots
            </div>
          </div>
          <div className="p-2 rounded-lg bg-amber-100 text-amber-600">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-indigo-200/80 rounded-xl p-4 flex items-start justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Schedule Budget</div>
            <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
              {config.examDays * config.slotsPerDay} slots
            </div>
            <div className="text-xs text-indigo-700 font-medium tabular-nums">
              {config.examDays} days · {config.slotsPerDay} per day
            </div>
          </div>
          <div className="p-2 rounded-lg bg-indigo-100 text-indigo-600">
            <CalendarClock className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Segmented Input Category Switcher + CSV Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-sky-100/80 rounded-lg border border-sky-200/80 overflow-x-auto">
          {(
            [
              { id: 'students', label: `Students (${students.length})` },
              { id: 'rooms', label: `Rooms (${rooms.length})` },
              { id: 'teachers', label: `Invigilators (${teachers.length})` },
              { id: 'config', label: 'Schedule Rules' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setShowBulkEditor(false);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab !== 'config' && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-700 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload CSV
            </button>
            <button
              type="button"
              onClick={openBulkEditor}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                showBulkEditor
                  ? 'bg-blue-600 border-blue-700 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              {showBulkEditor ? 'Close Bulk Editor' : 'Bulk Edit / Paste CSV'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'students') {
                  triggerDownloadText(studentsToCSV(students), 'current_enrollments.csv');
                } else if (activeTab === 'rooms') {
                  triggerDownloadText(roomsToCSV(rooms), 'current_rooms.csv');
                } else {
                  triggerDownloadText(teachersToCSV(teachers), 'current_teachers.csv');
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'students') {
                  triggerDownloadText(SAMPLE_ENROLLMENT_CSV, 'sample_enrollments.csv');
                } else if (activeTab === 'rooms') {
                  triggerDownloadText(SAMPLE_ROOMS_CSV, 'sample_rooms.csv');
                } else {
                  triggerDownloadText(SAMPLE_TEACHERS_CSV, 'sample_teachers.csv');
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Sample CSV
            </button>
          </div>
        )}
      </div>

      {/* Validation Issues */}
      {issues.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900">
          <div className="flex items-center justify-between font-medium mb-1.5">
            <span className="inline-flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              CSV Import Validation Notes ({issues.length})
            </span>
            <button
              type="button"
              onClick={() => setIssues([])}
              className="text-amber-700 hover:text-amber-900 underline"
            >
              Dismiss
            </button>
          </div>
          <ul className="list-disc pl-5 space-y-0.5 text-amber-800">
            {issues.slice(0, 5).map((issue, idx) => (
              <li key={idx}>{issue.message}</li>
            ))}
            {issues.length > 5 && <li>...and {issues.length - 5} more note(s).</li>}
          </ul>
        </div>
      )}

      {/* Bulk CSV Editor */}
      {showBulkEditor && activeTab !== 'config' && (
        <div className="bg-white border border-blue-200 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-900">
              Bulk Edit {activeTab} CSV
            </span>
            <span className="text-xs text-slate-500 font-mono">
              {activeTab === 'students'
                ? 'StudentID,Subjects (e.g. S001,"DAA; DBMS; AI")'
                : activeTab === 'rooms'
                  ? 'Room,Benches,SeatsPerBench,Capacity'
                  : 'TeacherID,Name,Department,MaxDuties'}
            </span>
          </div>
          <textarea
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            rows={7}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowBulkEditor(false)}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleCsvTextImport(bulkText, activeTab)}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Apply Changes
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: STUDENTS */}
      {activeTab === 'students' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <form
              onSubmit={handleAddStudent}
              className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-3 border-b border-sky-100 bg-sky-50/50"
            >
              <input
                type="text"
                value={newStudentId}
                onChange={(e) => setNewStudentId(e.target.value)}
                placeholder="StudentID (e.g. S037)"
                className="w-full sm:w-36 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                value={newStudentSubjects}
                onChange={(e) => setNewStudentSubjects(e.target.value)}
                placeholder="Subjects separated by ; or , (e.g. DAA; DBMS; AI)"
                className="flex-1 min-w-[200px] px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add / Merge
              </button>
            </form>

            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Student ID</th>
                    <th className="px-4 py-2.5">Enrolled Subjects</th>
                    <th className="px-4 py-2.5 text-right">Count</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500">
                        No students added yet. Load a template, upload a CSV, or add a student above.
                      </td>
                    </tr>
                  ) : (
                    students.map((s) => {
                      const isEditing = editingStudentId === s.studentId;
                      return (
                        <tr key={s.studentId} className="hover:bg-sky-50/40">
                          <td className="px-4 py-2.5 font-mono text-xs font-semibold text-blue-800">
                            {s.studentId}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-slate-700 font-mono">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editStudentSubjects}
                                onChange={(e) => setEditStudentSubjects(e.target.value)}
                                className="w-full px-2 py-1 text-xs bg-white border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            ) : (
                              s.subjects.join(' · ')
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right text-xs text-slate-600 tabular-nums">
                            {s.subjects.length}
                          </td>
                          <td className="px-4 py-2.5 text-right whitespace-nowrap">
                            {isEditing ? (
                              <span className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => saveStudentEdit(s.studentId)}
                                  aria-label={`Save ${s.studentId}`}
                                  className="p-1 text-emerald-600 hover:text-emerald-800"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingStudentId(null)}
                                  aria-label="Cancel edit"
                                  className="p-1 text-slate-400 hover:text-slate-700"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingStudentId(s.studentId);
                                    setEditStudentSubjects(s.subjects.join('; '));
                                  }}
                                  aria-label={`Edit ${s.studentId}`}
                                  className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateStudents(
                                      students.filter((item) => item.studentId !== s.studentId)
                                    )
                                  }
                                  aria-label={`Remove ${s.studentId}`}
                                  className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Extracted Subject Enrollments
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 mb-3">
              Automatically parsed from student records for graph vertices.
            </p>
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {subjectCounts.map((item, idx) => {
                const maxC = subjectCounts[0]?.count || 1;
                const pct = Math.round((item.count / maxC) * 100);
                const barClass = BAR_COLORS[idx % BAR_COLORS.length];
                return (
                  <div key={item.subject} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-slate-800">
                        {item.subject}
                      </span>
                      <span className="text-slate-600 tabular-nums">
                        {item.count} students
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${barClass} rounded-full transition-all`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ROOMS */}
      {activeTab === 'rooms' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <form
            onSubmit={handleAddRoom}
            className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 border-b border-emerald-100 bg-emerald-50/50"
          >
            <input
              type="text"
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              placeholder="Room Name (e.g. D104)"
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              type="number"
              min={1}
              value={newRoomBenches}
              onChange={(e) => {
                setNewRoomBenches(e.target.value);
                const b = parseInt(e.target.value, 10) || 1;
                const sp = parseInt(newRoomSeatsPerBench, 10) || 1;
                setNewRoomCapacity(String(b * sp));
              }}
              placeholder="Benches"
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              type="number"
              min={1}
              value={newRoomSeatsPerBench}
              onChange={(e) => {
                setNewRoomSeatsPerBench(e.target.value);
                const b = parseInt(newRoomBenches, 10) || 1;
                const sp = parseInt(e.target.value, 10) || 1;
                setNewRoomCapacity(String(b * sp));
              }}
              placeholder="Seats / Bench"
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input
              type="number"
              min={1}
              value={newRoomCapacity}
              onChange={(e) => setNewRoomCapacity(e.target.value)}
              placeholder="Capacity"
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Room
            </button>
          </form>

          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Room Name</th>
                <th className="px-4 py-2.5 text-right">Benches</th>
                <th className="px-4 py-2.5 text-right">Seats / Bench</th>
                <th className="px-4 py-2.5 text-right">Usable Capacity</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rooms.map((r) => {
                const isEditing = editingRoomName === r.name;
                return (
                  <tr key={r.name} className="hover:bg-emerald-50/40">
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-emerald-800">
                      {r.name}
                    </td>
                    <td className="px-4 py-2.5 text-right text-xs text-slate-700 tabular-nums">
                      {isEditing ? (
                        <input
                          type="number"
                          min={1}
                          value={editRoomBenches}
                          onChange={(e) => {
                            setEditRoomBenches(e.target.value);
                            const b = parseInt(e.target.value, 10) || 1;
                            const sp = parseInt(editRoomSeatsPerBench, 10) || 1;
                            setEditRoomCapacity(String(b * sp));
                          }}
                          className="w-20 px-2 py-1 text-right text-xs bg-white border border-emerald-300 rounded"
                        />
                      ) : (
                        r.benches
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right text-xs text-slate-700 tabular-nums">
                      {isEditing ? (
                        <input
                          type="number"
                          min={1}
                          value={editRoomSeatsPerBench}
                          onChange={(e) => {
                            setEditRoomSeatsPerBench(e.target.value);
                            const b = parseInt(editRoomBenches, 10) || 1;
                            const sp = parseInt(e.target.value, 10) || 1;
                            setEditRoomCapacity(String(b * sp));
                          }}
                          className="w-20 px-2 py-1 text-right text-xs bg-white border border-emerald-300 rounded"
                        />
                      ) : (
                        r.seatsPerBench
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right text-xs font-medium text-slate-900 tabular-nums">
                      {isEditing ? (
                        <input
                          type="number"
                          min={1}
                          value={editRoomCapacity}
                          onChange={(e) => setEditRoomCapacity(e.target.value)}
                          className="w-20 px-2 py-1 text-right text-xs bg-white border border-emerald-300 rounded"
                        />
                      ) : (
                        `${r.capacity} seats`
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      {isEditing ? (
                        <span className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => saveRoomEdit(r.name)}
                            aria-label={`Save room ${r.name}`}
                            className="p-1 text-emerald-600 hover:text-emerald-800"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingRoomName(null)}
                            aria-label="Cancel room edit"
                            className="p-1 text-slate-400 hover:text-slate-700"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingRoomName(r.name);
                              setEditRoomBenches(String(r.benches));
                              setEditRoomSeatsPerBench(String(r.seatsPerBench));
                              setEditRoomCapacity(String(r.capacity));
                            }}
                            aria-label={`Edit room ${r.name}`}
                            className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateRooms(rooms.filter((item) => item.name !== r.name))
                            }
                            aria-label={`Remove room ${r.name}`}
                            className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: TEACHERS / INVIGILATORS */}
      {activeTab === 'teachers' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <form
            onSubmit={handleAddTeacher}
            className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 border-b border-amber-100 bg-amber-50/50"
          >
            <input
              type="text"
              value={newTeacherId}
              onChange={(e) => setNewTeacherId(e.target.value)}
              placeholder="Teacher ID (T07)"
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <input
              type="text"
              value={newTeacherName}
              onChange={(e) => setNewTeacherName(e.target.value)}
              placeholder="Full Name"
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <input
              type="text"
              value={newTeacherDept}
              onChange={(e) => setNewTeacherDept(e.target.value)}
              placeholder="Department"
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <input
              type="number"
              min={1}
              value={newTeacherMax}
              onChange={(e) => setNewTeacherMax(e.target.value)}
              placeholder="Max Duties"
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <button
              type="submit"
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-amber-600 rounded-lg hover:bg-amber-700 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Teacher
            </button>
          </form>

          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Teacher ID</th>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Department</th>
                <th className="px-4 py-2.5 text-right">Max Duties</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teachers.map((t) => {
                const isEditing = editingTeacherId === t.teacherId;
                return (
                  <tr key={t.teacherId} className="hover:bg-amber-50/40">
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-amber-800">
                      {t.teacherId}
                    </td>
                    <td className="px-4 py-2.5 text-xs font-medium text-slate-800">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editTeacherName}
                          onChange={(e) => setEditTeacherName(e.target.value)}
                          className="w-full px-2 py-1 text-xs bg-white border border-amber-300 rounded"
                        />
                      ) : (
                        t.name
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-600">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editTeacherDept}
                          onChange={(e) => setEditTeacherDept(e.target.value)}
                          className="w-full px-2 py-1 text-xs bg-white border border-amber-300 rounded"
                        />
                      ) : (
                        t.department
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right text-xs text-slate-700 tabular-nums">
                      {isEditing ? (
                        <input
                          type="number"
                          min={1}
                          value={editTeacherMax}
                          onChange={(e) => setEditTeacherMax(e.target.value)}
                          className="w-16 px-2 py-1 text-right text-xs bg-white border border-amber-300 rounded"
                        />
                      ) : (
                        t.maxDuties
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      {isEditing ? (
                        <span className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => saveTeacherEdit(t.teacherId)}
                            aria-label={`Save teacher ${t.teacherId}`}
                            className="p-1 text-emerald-600 hover:text-emerald-800"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingTeacherId(null)}
                            aria-label="Cancel teacher edit"
                            className="p-1 text-slate-400 hover:text-slate-700"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTeacherId(t.teacherId);
                              setEditTeacherName(t.name);
                              setEditTeacherDept(t.department);
                              setEditTeacherMax(String(t.maxDuties));
                            }}
                            aria-label={`Edit teacher ${t.teacherId}`}
                            className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateTeachers(
                                teachers.filter((item) => item.teacherId !== t.teacherId)
                              )
                            }
                            aria-label={`Remove teacher ${t.teacherId}`}
                            className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: SCHEDULE CONFIGURATION */}
      {activeTab === 'config' && (
        <div className="bg-white border border-indigo-200/80 rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Examination Window & Slots
            </h2>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                <span>Examination Days</span>
                <span className="font-mono font-semibold text-blue-700 tabular-nums">
                  {config.examDays} days
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                value={config.examDays}
                onChange={(e) =>
                  onUpdateConfig({ ...config, examDays: Number(e.target.value) })
                }
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                <span>Slots per Day</span>
                <span className="font-mono font-semibold text-blue-700 tabular-nums">
                  {config.slotsPerDay} slots/day
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={4}
                value={config.slotsPerDay}
                onChange={(e) =>
                  onUpdateConfig({ ...config, slotsPerDay: Number(e.target.value) })
                }
                className="w-full accent-blue-600"
              />
            </div>

            <div className="pt-2">
              <div className="text-xs font-medium text-slate-700 mb-2">Slot Labels</div>
              <div className="grid grid-cols-2 gap-2">
                {Array.from({ length: config.slotsPerDay }).map((_, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={config.slotNames[idx] ?? `Slot ${idx + 1}`}
                    onChange={(e) => {
                      const next = [...config.slotNames];
                      next[idx] = e.target.value;
                      onUpdateConfig({ ...config, slotNames: next });
                    }}
                    className="px-3 py-1.5 text-xs bg-sky-50/50 border border-sky-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Study Gap Constraint (DSATUR)
            </h2>
            <label className="flex items-start gap-3 p-3 rounded-lg border border-sky-200 bg-sky-50/60 cursor-pointer">
              <input
                type="checkbox"
                checked={config.enforceStudyGap}
                onChange={(e) =>
                  onUpdateConfig({ ...config, enforceStudyGap: e.target.checked })
                }
                className="mt-0.5 accent-blue-600"
              />
              <div>
                <div className="text-xs font-medium text-slate-900">
                  Enforce minimum preparation gap between exams
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  Prevents students from writing back-to-back exams when slot budget permits.
                </div>
              </div>
            </label>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                <span>Minimum Gap Between Same-Student Exams</span>
                <span className="font-mono font-semibold text-blue-700 tabular-nums">
                  {config.minStudyGap} slot(s)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={3}
                disabled={!config.enforceStudyGap}
                value={config.minStudyGap}
                onChange={(e) =>
                  onUpdateConfig({ ...config, minStudyGap: Number(e.target.value) })
                }
                className="w-full accent-blue-600 disabled:opacity-40"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={onRunAndViewTrace}
                className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-sky-500 rounded-lg hover:from-blue-700 hover:to-sky-600 transition-all"
              >
                Inspect Algorithm Trace →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
