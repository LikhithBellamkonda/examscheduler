import React, { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { formatSlotLabel } from '../algorithms/schedulerEngine';
import {
  SchedulerConfig,
  SchedulerResult,
  StudentEnrollment,
} from '../types/scheduler';
import { exportTimetableCSV, exportTimetableExcel } from '../utils/exportUtils';
import { getSlotStyle } from './AlgorithmTraceView';

interface TimetableViewProps {
  result: SchedulerResult;
  students: StudentEnrollment[];
  config: SchedulerConfig;
}

const DAY_HEADER_COLORS = [
  'bg-sky-600 text-white',
  'bg-blue-600 text-white',
  'bg-emerald-600 text-white',
  'bg-amber-500 text-white',
  'bg-teal-600 text-white',
  'bg-indigo-600 text-white',
];

export const TimetableView: React.FC<TimetableViewProps> = ({
  result,
  students,
  config,
}) => {
  const [subTab, setSubTab] = useState<'master' | 'student'>('master');
  const [layoutMode, setLayoutMode] = useState<'grid' | 'table'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState(
    students[0]?.studentId ?? ''
  );

  const activeStudentId = students.some((s) => s.studentId === selectedStudentId)
    ? selectedStudentId
    : students[0]?.studentId ?? '';

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return result.scheduledExams;
    return result.scheduledExams.filter(
      (e) =>
        e.subject.toLowerCase().includes(q) ||
        (e.roomName ?? '').toLowerCase().includes(q) ||
        (e.teacherName ?? '').toLowerCase().includes(q) ||
        e.slotLabel.toLowerCase().includes(q)
    );
  }, [result.scheduledExams, searchQuery]);

  const totalDays = Math.max(
    config.examDays,
    Math.ceil(Math.max(1, result.totalSlotsUsed) / Math.max(1, config.slotsPerDay))
  );

  const studentSchedule = useMemo(() => {
    const stu = students.find((s) => s.studentId === activeStudentId);
    if (!stu) return [];
    const examBySubj = new Map(result.scheduledExams.map((e) => [e.subject, e]));
    const seatBySubj = new Map(
      result.seatAssignments
        .filter((sa) => sa.studentId === activeStudentId)
        .map((sa) => [sa.subject, sa])
    );

    const list = stu.subjects
      .map((subj) => {
        const exam = examBySubj.get(subj);
        if (!exam) return null;
        const seat = seatBySubj.get(subj);
        return {
          ...exam,
          bench: seat?.bench ?? null,
          seat: seat?.seat ?? null,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => a.slotIndex - b.slotIndex);

    return list.map((item, idx) => {
      const prev = idx > 0 ? list[idx - 1] : null;
      const gapSlots = prev ? item.slotIndex - prev.slotIndex - 1 : null;
      return { ...item, gapFromPrevious: gapSlots };
    });
  }, [students, activeStudentId, result]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-sky-200/70 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Examination Timetable & Student Schedules
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Conflict-free slot assignments color-matched to DSATUR across {result.totalSlotsUsed} slot(s).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 bg-sky-100/80 rounded-lg border border-sky-200/80">
            <button
              type="button"
              onClick={() => setSubTab('master')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                subTab === 'master'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Master Timetable
            </button>
            <button
              type="button"
              onClick={() => setSubTab('student')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                subTab === 'student'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Student Analysis
            </button>
          </div>

          <button
            type="button"
            onClick={() => exportTimetableCSV(result)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => exportTimetableExcel(result)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Excel (.xlsx)
          </button>
        </div>
      </div>

      {result.exceededConfiguredSlots && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900">
          DSATUR required {result.totalSlotsUsed} slot(s), which exceeds the configured budget of{' '}
          {config.examDays * config.slotsPerDay} slot(s). Extra day(s) were automatically added below to keep the schedule conflict-free.
        </div>
      )}

      {subTab === 'master' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter subject, room, or teacher..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80">
              <button
                type="button"
                onClick={() => setLayoutMode('grid')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  layoutMode === 'grid'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Day × Slot Grid
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('table')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  layoutMode === 'table'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Schedule Table
              </button>
            </div>
          </div>

          {layoutMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {Array.from({ length: totalDays }).map((_, dayIdx) => {
                const dayNum = dayIdx + 1;
                const dayHeaderClass = DAY_HEADER_COLORS[dayIdx % DAY_HEADER_COLORS.length];
                return (
                  <div
                    key={dayNum}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                  >
                    <div className={`px-4 py-2.5 flex items-center justify-between ${dayHeaderClass}`}>
                      <span className="text-sm font-semibold">Day {dayNum}</span>
                      <span className="text-xs font-mono opacity-90 tabular-nums">
                        {dayNum > config.examDays ? 'Extended' : 'Scheduled'}
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {Array.from({ length: config.slotsPerDay }).map((__, sIdx) => {
                        const slotIndex = dayIdx * config.slotsPerDay + sIdx;
                        const slotInfo = formatSlotLabel(slotIndex, config);
                        const slotExams = filteredExams.filter(
                          (e) => e.slotIndex === slotIndex
                        );
                        const slotColor = getSlotStyle(slotIndex);
                        return (
                          <div key={slotIndex} className="p-3.5 space-y-2">
                            <div className="flex items-center justify-between text-xs text-slate-600">
                              <span className="font-semibold text-slate-800">
                                {slotInfo.slotLabel.split('·')[1]?.trim()}
                              </span>
                              <span className="font-mono tabular-nums text-slate-500">
                                C{slotIndex}
                              </span>
                            </div>
                            {slotExams.length === 0 ? (
                              <div className="text-xs text-slate-400 italic py-1">
                                No examinations
                              </div>
                            ) : (
                              <div className="space-y-2">
                                {slotExams.map((ex) => (
                                  <div
                                    key={ex.subject}
                                    className={`p-2.5 rounded-lg border ${slotColor.bg}`}
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="font-mono text-xs font-bold">
                                        {ex.subject}
                                      </span>
                                      <span className="text-xs font-mono font-semibold tabular-nums">
                                        {ex.roomName ?? 'No Room'}
                                      </span>
                                    </div>
                                    <div className="mt-1 flex items-center justify-between text-xs opacity-85">
                                      <span className="tabular-nums">
                                        {ex.studentCount} students
                                      </span>
                                      <span className="truncate max-w-[125px]">
                                        {ex.teacherName ?? 'Unfilled'}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-sky-50/70 border-b border-slate-200 text-xs font-medium text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5">Subject</th>
                    <th className="px-4 py-2.5">Schedule Slot</th>
                    <th className="px-4 py-2.5 text-right">Students</th>
                    <th className="px-4 py-2.5">Room</th>
                    <th className="px-4 py-2.5 text-right">Utilization</th>
                    <th className="px-4 py-2.5">Invigilator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredExams.map((ex) => (
                    <tr key={ex.subject} className="hover:bg-sky-50/40">
                      <td className="px-4 py-2.5 font-mono text-xs font-semibold text-blue-800">
                        {ex.subject}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-700">
                        {ex.slotLabel}{' '}
                        <span className="font-mono text-slate-400">(C{ex.slotIndex})</span>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums text-slate-800">
                        {ex.studentCount}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs font-semibold text-emerald-700">
                        {ex.roomName ?? 'UNASSIGNED'}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums text-slate-700">
                        {ex.utilization.toFixed(0)}%
                      </td>
                      <td className="px-4 py-2.5 text-xs text-slate-700">
                        {ex.teacherName ? `${ex.teacherName} (${ex.teacherId})` : 'Unfilled'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* STUDENT ANALYSIS TAB */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 bg-white border border-sky-200/80 rounded-xl p-4 space-y-3">
            <label className="block text-xs font-semibold text-slate-700">
              Select Student ID ({students.length} total)
            </label>
            <select
              value={activeStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-sky-50/60 border border-sky-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {students.map((s) => (
                <option key={s.studentId} value={s.studentId}>
                  {s.studentId} ({s.subjects.length} subjects)
                </option>
              ))}
            </select>
            <div className="text-xs text-slate-500">
              Click any student ID below to inspect individual exam dates, room bench/seat assignments, and preparation gaps.
            </div>
            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {students.map((s) => (
                <button
                  key={s.studentId}
                  type="button"
                  onClick={() => setSelectedStudentId(s.studentId)}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors ${
                    s.studentId === activeStudentId
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'hover:bg-sky-50 text-slate-700'
                  }`}
                >
                  <span className="font-mono">{s.studentId}</span>
                  <span
                    className={`truncate max-w-[160px] ${
                      s.studentId === activeStudentId ? 'text-blue-100' : 'text-slate-500'
                    }`}
                  >
                    {s.subjects.join(', ')}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-gradient-to-r from-blue-600 to-sky-500 text-white flex items-center justify-between">
              <span className="text-sm font-semibold">
                Personal Schedule · <span className="font-mono">{activeStudentId}</span>
              </span>
              <span className="text-xs font-mono opacity-90 tabular-nums">
                {studentSchedule.length} exam(s)
              </span>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Subject</th>
                  <th className="px-4 py-2.5">Time Slot</th>
                  <th className="px-4 py-2.5">Room & Seat</th>
                  <th className="px-4 py-2.5 text-right">Gap From Prev</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studentSchedule.map((item) => (
                  <tr key={item.subject} className="hover:bg-sky-50/40">
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold text-blue-800">
                      {item.subject}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-700">{item.slotLabel}</td>
                    <td className="px-4 py-2.5 font-mono text-xs text-slate-800">
                      {item.roomName
                        ? `${item.roomName} · Bench ${item.bench ?? '-'}, Seat ${
                            item.seat ?? '-'
                          }`
                        : 'Unassigned'}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums">
                      {item.gapFromPrevious === null ? (
                        <span className="text-slate-400">First exam</span>
                      ) : item.gapFromPrevious < 0 ? (
                        <span className="text-rose-700 font-semibold">Clash!</span>
                      ) : item.gapFromPrevious === 0 ? (
                        <span className="text-amber-700 font-semibold">0 slots (Back-to-back)</span>
                      ) : (
                        <span className="text-emerald-700 font-semibold">
                          {item.gapFromPrevious} slot(s)
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
