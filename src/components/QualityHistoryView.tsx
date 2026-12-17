import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  History,
  Save,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { SavedRun, SchedulerResult } from '../types/scheduler';
import {
  exportFullWorkbookExcel,
  exportInvigilatorsCSV,
  exportSeatingCSV,
  exportSeatingExcel,
  exportTimetableCSV,
  exportTimetableExcel,
} from '../utils/exportUtils';

interface QualityHistoryViewProps {
  result: SchedulerResult;
  savedRuns: SavedRun[];
  onSaveCurrentRun: (name: string) => void;
  onLoadSavedRun: (runId: string) => void;
  onDeleteSavedRun: (runId: string) => void;
}

export const QualityHistoryView: React.FC<QualityHistoryViewProps> = ({
  result,
  savedRuns,
  onSaveCurrentRun,
  onLoadSavedRun,
  onDeleteSavedRun,
}) => {
  const [runName, setRunName] = useState('');
  const q = result.quality;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const label =
      runName.trim() || `Schedule Run (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;
    onSaveCurrentRun(label);
    setRunName('');
  };

  const hardConflictFree =
    q.studentConflicts === 0 && q.roomConflicts === 0 && q.teacherConflicts === 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Verified Quality Analysis, Exports & History
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Exact verification of student, room, and teacher conflicts, study gaps, exports, and saved runs.
        </p>
      </div>

      {/* Quality Score Overview + Verification Checks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Verified Timetable Quality Score
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-semibold text-slate-900 tabular-nums">
                {q.overallScore}
              </span>
              <span className="text-sm text-slate-400 font-mono">/ 100</span>
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold">
              {hardConflictFree ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600" />
              )}
              <span
                className={
                  q.overallScore >= 85
                    ? 'text-emerald-700'
                    : q.overallScore >= 65
                      ? 'text-amber-700'
                      : 'text-red-700'
                }
              >
                Rating: {q.rating}
              </span>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
            <div className="text-xs font-semibold text-slate-800">Diagnostics</div>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {q.suggestions.map((msg, idx) => (
                <li key={idx} className="leading-relaxed">
                  · {msg}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">
              Exact Constraint & Utilization Metrics
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 border-b border-slate-100">
            <div className="p-4">
              <div className="text-xs text-slate-500">Student Conflicts</div>
              <div
                className={`mt-1 text-xl font-semibold font-mono tabular-nums ${
                  q.studentConflicts === 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {q.studentConflicts}
              </div>
              <div className="text-xs text-slate-400">0 expected</div>
            </div>
            <div className="p-4">
              <div className="text-xs text-slate-500">Room Conflicts</div>
              <div
                className={`mt-1 text-xl font-semibold font-mono tabular-nums ${
                  q.roomConflicts === 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {q.roomConflicts}
              </div>
              <div className="text-xs text-slate-400">Double bookings</div>
            </div>
            <div className="p-4">
              <div className="text-xs text-slate-500">Teacher Conflicts</div>
              <div
                className={`mt-1 text-xl font-semibold font-mono tabular-nums ${
                  q.teacherConflicts === 0 ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {q.teacherConflicts}
              </div>
              <div className="text-xs text-slate-400">Clashes / over-limit</div>
            </div>
            <div className="p-4">
              <div className="text-xs text-slate-500">Capacity Overflows</div>
              <div
                className={`mt-1 text-xl font-semibold font-mono tabular-nums ${
                  q.capacityOverflows === 0 ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {q.capacityOverflows}
              </div>
              <div className="text-xs text-slate-400">Unseated exams</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
            <div className="p-4">
              <div className="text-xs text-slate-500">Avg Study Gap</div>
              <div className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-900">
                {q.averageStudyGapSlots.toFixed(2)}
              </div>
              <div className="text-xs text-slate-400">slots between exams</div>
            </div>
            <div className="p-4">
              <div className="text-xs text-slate-500">Room Utilization</div>
              <div className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-900">
                {q.averageRoomUtilization.toFixed(1)}%
              </div>
              <div className="text-xs text-slate-400">seat efficiency</div>
            </div>
            <div className="p-4">
              <div className="text-xs text-slate-500">Teacher Balance</div>
              <div className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-900">
                {q.teacherBalanceScore} / 100
              </div>
              <div className="text-xs text-slate-400">duty fairness</div>
            </div>
            <div className="p-4">
              <div className="text-xs text-slate-500">Slot Spread</div>
              <div className="mt-1 text-xl font-semibold font-mono tabular-nums text-slate-900">
                {q.totalSlotsUsed} / {q.availableSlots}
              </div>
              <div className="text-xs text-slate-400">used / budget</div>
            </div>
          </div>
        </div>
      </div>

      {/* Export Center */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Export Schedules & Reports
            </h2>
            <p className="text-xs text-slate-500">
              Download formatted Excel (.xlsx) workbooks or CSV files ready for printing and distribution.
            </p>
          </div>
          <button
            type="button"
            onClick={() => exportFullWorkbookExcel(result)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Download Complete Workbook (.xlsx)
          </button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => exportTimetableCSV(result)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Timetable CSV
          </button>
          <button
            type="button"
            onClick={() => exportTimetableExcel(result)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Timetable Excel
          </button>
          <button
            type="button"
            onClick={() => exportSeatingCSV(result)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Seating CSV
          </button>
          <button
            type="button"
            onClick={() => exportSeatingExcel(result)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Seating Excel
          </button>
          <button
            type="button"
            onClick={() => exportInvigilatorsCSV(result)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Invigilators CSV
          </button>
        </div>
      </div>

      {/* Saved Schedule History */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-slate-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Saved Scheduling Runs ({savedRuns.length})
            </h2>
          </div>

          <form onSubmit={handleSave} className="flex items-center gap-2">
            <input
              type="text"
              value={runName}
              onChange={(e) => setRunName(e.target.value)}
              placeholder="Run label (e.g. Mid-Term Final)"
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              Save Snapshot
            </button>
          </form>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/70 border-b border-slate-200 text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Run Name</th>
              <th className="px-4 py-2.5">Saved At</th>
              <th className="px-4 py-2.5 text-right">Students / Subjects</th>
              <th className="px-4 py-2.5 text-right">Slots</th>
              <th className="px-4 py-2.5 text-right">Quality</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {savedRuns.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  No saved runs yet. Click "Save Snapshot" above to archive this schedule in browser history.
                </td>
              </tr>
            ) : (
              savedRuns.map((run) => (
                <tr key={run.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-2.5 font-medium text-slate-900">{run.name}</td>
                  <td className="px-4 py-2.5 text-slate-500 font-mono">
                    {new Date(run.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700">
                    {run.studentCount} / {run.subjectCount}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-slate-700">
                    {run.totalSlotsUsed}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                    {run.qualityScore}/100 ({run.rating})
                  </td>
                  <td className="px-4 py-2.5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => onLoadSavedRun(run.id)}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSavedRun(run.id)}
                      aria-label={`Delete ${run.name}`}
                      className="inline-flex text-slate-400 hover:text-red-600 align-middle"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
