import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { ExamRoom, SchedulerResult, Teacher } from '../types/scheduler';
import {
  exportInvigilatorsCSV,
  exportSeatingCSV,
  exportSeatingExcel,
} from '../utils/exportUtils';

interface RoomsSeatingViewProps {
  result: SchedulerResult;
  rooms: ExamRoom[];
  teachers: Teacher[];
}

export const RoomsSeatingView: React.FC<RoomsSeatingViewProps> = ({
  result,
  rooms,
  teachers,
}) => {
  const [selectedSubject, setSelectedSubject] = useState(
    result.scheduledExams[0]?.subject ?? ''
  );

  const activeExam = useMemo(() => {
    return (
      result.scheduledExams.find((e) => e.subject === selectedSubject) ??
      result.scheduledExams[0] ??
      null
    );
  }, [result.scheduledExams, selectedSubject]);

  const activeRoom = useMemo(() => {
    if (!activeExam?.roomName) return null;
    return rooms.find((r) => r.name === activeExam.roomName) ?? null;
  }, [activeExam, rooms]);

  const seatsForActiveExam = useMemo(() => {
    if (!activeExam) return [];
    return result.seatAssignments.filter((s) => s.subject === activeExam.subject);
  }, [result.seatAssignments, activeExam]);

  const teacherDutySummary = useMemo(() => {
    return teachers.map((t) => {
      const assigned = result.teacherAssignments.filter((a) => a.teacherId === t.teacherId);
      return {
        ...t,
        assignedCount: assigned.length,
        sessions: assigned,
      };
    });
  }, [teachers, result.teacherAssignments]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-emerald-200/70 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Rooms, Seating Map & Invigilator Roster
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Inspect FFD room utilization, physical bench seating plans, and greedy teacher duty balancing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportSeatingCSV(result)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Seating CSV
          </button>
          <button
            type="button"
            onClick={() => exportSeatingExcel(result)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Seating Excel
          </button>
          <button
            type="button"
            onClick={() => exportInvigilatorsCSV(result)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Invigilators CSV
          </button>
        </div>
      </div>

      {/* Interactive Room Seating Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 bg-white border border-teal-200/80 rounded-xl p-4 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Select Examination Session
          </h2>
          <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
            {result.scheduledExams.map((ex) => {
              const isSelected = activeExam?.subject === ex.subject;
              return (
                <button
                  key={ex.subject}
                  type="button"
                  onClick={() => setSelectedSubject(ex.subject)}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors ${
                    isSelected
                      ? 'bg-teal-600 border-teal-700 text-white shadow-xs'
                      : 'bg-white border-slate-200 hover:bg-teal-50/60 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold">{ex.subject}</span>
                    <span className="font-mono tabular-nums">
                      Room {ex.roomName ?? 'None'}
                    </span>
                  </div>
                  <div
                    className={`mt-1 flex items-center justify-between ${
                      isSelected ? 'text-teal-100' : 'text-slate-500'
                    }`}
                  >
                    <span>{ex.slotLabel}</span>
                    <span className="tabular-nums">
                      {ex.studentCount}/{ex.roomCapacity} ({ex.utilization.toFixed(0)}%)
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-4 space-y-4">
          {activeExam && activeRoom ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Room <span className="text-teal-700">{activeRoom.name}</span> ·{' '}
                    <span className="text-blue-700">{activeExam.subject}</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {activeExam.slotLabel} · Invigilator:{' '}
                    {activeExam.teacherName ?? 'Unfilled'} ·{' '}
                    <span className="font-mono font-medium text-teal-700 tabular-nums">
                      {seatsForActiveExam.length} seated / {activeRoom.capacity} capacity (
                      {activeRoom.capacity - seatsForActiveExam.length} empty)
                    </span>
                  </p>
                </div>
              </div>

              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {Array.from({ length: activeRoom.benches }).map((_, bIdx) => {
                  const benchNum = bIdx + 1;
                  return (
                    <div
                      key={benchNum}
                      className="flex items-center gap-3 p-2 rounded-lg bg-teal-50/40 border border-teal-200/70"
                    >
                      <span className="w-16 text-xs font-mono font-semibold text-teal-800 shrink-0 tabular-nums">
                        Bench {benchNum}
                      </span>
                      <div
                        className="flex-1 grid gap-2"
                        style={{
                          gridTemplateColumns: `repeat(${Math.max(
                            1,
                            activeRoom.seatsPerBench
                          )}, minmax(0, 1fr))`,
                        }}
                      >
                        {Array.from({ length: activeRoom.seatsPerBench }).map((__, sIdx) => {
                          const seatNum = sIdx + 1;
                          const assigned = seatsForActiveExam.find(
                            (p) => p.bench === benchNum && p.seat === seatNum
                          );
                          return (
                            <div
                              key={seatNum}
                              className={`px-2.5 py-2 rounded-md border text-center text-xs font-mono ${
                                assigned
                                  ? 'bg-sky-50 border-sky-300 text-sky-900 font-semibold'
                                  : 'bg-white border-dashed border-slate-300 text-slate-400'
                              }`}
                            >
                              {assigned ? assigned.studentId : `Seat ${seatNum} Empty`}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {activeExam.overflowSeatCount > 0 && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  Capacity warning: {activeExam.overflowSeatCount} student(s) could not fit in{' '}
                  {activeRoom.name}.
                </div>
              )}
            </>
          ) : (
            <div className="py-12 text-center text-sm text-slate-500">
              No room allocated for the selected exam session.
            </div>
          )}
        </div>
      </div>

      {/* Room Utilization & Invigilator Load Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-emerald-200/80 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-emerald-600 text-white">
            <h2 className="text-sm font-semibold">Room Allocation & Utilization</h2>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-emerald-50/60 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-2">Subject</th>
                <th className="px-4 py-2">Room</th>
                <th className="px-4 py-2 text-right">Students / Cap</th>
                <th className="px-4 py-2 text-right">Utilization</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.roomAllocations.map((ra) => (
                <tr key={ra.subject} className="hover:bg-emerald-50/40">
                  <td className="px-4 py-2 font-mono font-semibold text-slate-900">
                    {ra.subject}
                  </td>
                  <td className="px-4 py-2 font-mono text-emerald-700 font-semibold">
                    {ra.roomName ?? 'UNASSIGNED'}
                  </td>
                  <td className="px-4 py-2 text-right font-mono tabular-nums text-slate-700">
                    {ra.studentCount} / {ra.roomCapacity}
                  </td>
                  <td className="px-4 py-2 text-right font-mono tabular-nums">
                    <span
                      className={
                        ra.status === 'overflow'
                          ? 'text-rose-700 font-semibold'
                          : ra.utilization >= 75
                            ? 'text-emerald-700 font-semibold'
                            : 'text-sky-700 font-semibold'
                      }
                    >
                      {ra.utilization.toFixed(0)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-amber-200/80 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-amber-500 text-white">
            <h2 className="text-sm font-semibold">Invigilator Workload Distribution</h2>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-amber-50/60 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-2">Teacher</th>
                <th className="px-4 py-2">Dept</th>
                <th className="px-4 py-2 text-right">Duties</th>
                <th className="px-4 py-2">Assigned Exams</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teacherDutySummary.map((td) => (
                <tr key={td.teacherId} className="hover:bg-amber-50/40">
                  <td className="px-4 py-2 font-medium text-slate-900">
                    {td.name}{' '}
                    <span className="font-mono text-amber-700">({td.teacherId})</span>
                  </td>
                  <td className="px-4 py-2 text-slate-600">{td.department}</td>
                  <td className="px-4 py-2 text-right font-mono font-semibold tabular-nums text-slate-800">
                    {td.assignedCount} / {td.maxDuties}
                  </td>
                  <td className="px-4 py-2 font-mono text-slate-600">
                    {td.sessions.length > 0
                      ? td.sessions.map((s) => `${s.subject}(${s.roomName})`).join(', ')
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
