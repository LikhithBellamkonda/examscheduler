/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { runSchedulerPipeline } from './algorithms/schedulerEngine';
import { AlgorithmTraceView } from './components/AlgorithmTraceView';
import { InputsView } from './components/InputsView';
import { QualityHistoryView } from './components/QualityHistoryView';
import { RoomsSeatingView } from './components/RoomsSeatingView';
import { TimetableView } from './components/TimetableView';
import { DATASET_PRESETS } from './data/presets';
import {
  ExamRoom,
  SavedRun,
  SchedulerConfig,
  StudentEnrollment,
  Teacher,
} from './types/scheduler';

type NavSection = 'trace' | 'inputs' | 'timetable' | 'rooms' | 'quality';

const HISTORY_STORAGE_KEY = 'exam_scheduler_saved_runs_v1';

export default function App() {
  const initialPreset = DATASET_PRESETS[0];

  const [activeSection, setActiveSection] = useState<NavSection>('trace');
  const [activePresetId, setActivePresetId] = useState<string>(initialPreset.id);
  const [students, setStudents] = useState<StudentEnrollment[]>(initialPreset.students);
  const [rooms, setRooms] = useState<ExamRoom[]>(initialPreset.rooms);
  const [teachers, setTeachers] = useState<Teacher[]>(initialPreset.teachers);
  const [config, setConfig] = useState<SchedulerConfig>(initialPreset.config);
  const [runNonce, setRunNonce] = useState(0);

  const [savedRuns, setSavedRuns] = useState<SavedRun[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(savedRuns));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedRuns]);

  const result = useMemo(() => {
    return runSchedulerPipeline(students, rooms, teachers, config);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [students, rooms, teachers, config, runNonce]);

  const handleLoadPreset = (presetId: string) => {
    const preset = DATASET_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setStudents(preset.students);
    setRooms(preset.rooms);
    setTeachers(preset.teachers);
    setConfig(preset.config);
  };

  const handleRunScheduler = () => {
    setRunNonce((n) => n + 1);
    setActiveSection('trace');
  };

  const handleSaveCurrentRun = (name: string) => {
    const snapshot: SavedRun = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      createdAt: new Date().toISOString(),
      studentCount: students.length,
      subjectCount: result.conflictGraph.vertexCount,
      roomCount: rooms.length,
      teacherCount: teachers.length,
      totalSlotsUsed: result.totalSlotsUsed,
      qualityScore: result.quality.overallScore,
      rating: result.quality.rating,
      students,
      rooms,
      teachers,
      config,
    };
    setSavedRuns((prev) => [snapshot, ...prev]);
  };

  const handleLoadSavedRun = (runId: string) => {
    const found = savedRuns.find((r) => r.id === runId);
    if (!found) return;
    setActivePresetId('custom');
    setStudents(found.students);
    setRooms(found.rooms);
    setTeachers(found.teachers);
    setConfig(found.config);
    setActiveSection('timetable');
  };

  const handleDeleteSavedRun = (runId: string) => {
    setSavedRuns((prev) => prev.filter((r) => r.id !== runId));
  };

  const navItems: Array<{ id: NavSection; label: string }> = [
    { id: 'trace', label: 'Algorithm Trace' },
    { id: 'inputs', label: 'Inputs' },
    { id: 'timetable', label: 'Timetable' },
    { id: 'rooms', label: 'Rooms & Seating' },
    { id: 'quality', label: 'Quality & History' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50/70 via-slate-50 to-emerald-50/30 text-slate-900">
      {/* Three-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-sky-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveSection('trace')}
            className="font-display text-base font-bold tracking-tight text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ExamScheduler
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-blue-700 border-blue-600 font-semibold'
                      : 'text-slate-600 border-transparent hover:text-blue-600'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleRunScheduler}
              className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-sky-500 rounded-lg hover:from-blue-700 hover:to-sky-600 shadow-xs transition-all whitespace-nowrap shrink-0"
            >
              Run Scheduler
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <nav className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`pb-0.5 whitespace-nowrap shrink-0 border-b-2 ${
                  isActive
                    ? 'text-blue-700 border-blue-600 font-semibold'
                    : 'text-slate-600 border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeSection === 'trace' && (
          <AlgorithmTraceView
            result={result}
            activePresetId={activePresetId}
            onSelectPreset={handleLoadPreset}
            onOpenInputs={() => setActiveSection('inputs')}
          />
        )}

        {activeSection === 'inputs' && (
          <InputsView
            students={students}
            rooms={rooms}
            teachers={teachers}
            config={config}
            activePresetId={activePresetId}
            onUpdateStudents={(next) => {
              setActivePresetId('custom');
              setStudents(next);
            }}
            onUpdateRooms={(next) => {
              setActivePresetId('custom');
              setRooms(next);
            }}
            onUpdateTeachers={(next) => {
              setActivePresetId('custom');
              setTeachers(next);
            }}
            onUpdateConfig={(next) => {
              setActivePresetId('custom');
              setConfig(next);
            }}
            onLoadPreset={handleLoadPreset}
            onRunAndViewTrace={() => setActiveSection('trace')}
          />
        )}

        {activeSection === 'timetable' && (
          <TimetableView result={result} students={students} config={config} />
        )}

        {activeSection === 'rooms' && (
          <RoomsSeatingView result={result} rooms={rooms} teachers={teachers} />
        )}

        {activeSection === 'quality' && (
          <QualityHistoryView
            result={result}
            savedRuns={savedRuns}
            onSaveCurrentRun={handleSaveCurrentRun}
            onLoadSavedRun={handleLoadSavedRun}
            onDeleteSavedRun={handleDeleteSavedRun}
          />
        )}
      </main>
    </div>
  );
}
