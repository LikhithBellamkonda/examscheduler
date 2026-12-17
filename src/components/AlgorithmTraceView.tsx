import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from 'lucide-react';
import { ALGORITHM_META, formatSlotLabel } from '../algorithms/schedulerEngine';
import { DATASET_PRESETS } from '../data/presets';
import { AlgorithmId, SchedulerResult } from '../types/scheduler';

interface AlgorithmTraceViewProps {
  result: SchedulerResult;
  activePresetId: string;
  onSelectPreset: (presetId: string) => void;
  onOpenInputs: () => void;
}

export const SLOT_COLORS = [
  { fill: '#DBEAFE', stroke: '#2563EB', text: '#1E3A8A', bg: 'bg-blue-50 border-blue-300 text-blue-900', dot: 'bg-blue-600' },
  { fill: '#D1FAE5', stroke: '#059669', text: '#064E3B', bg: 'bg-emerald-50 border-emerald-300 text-emerald-900', dot: 'bg-emerald-600' },
  { fill: '#FEF3C7', stroke: '#D97706', text: '#78350F', bg: 'bg-amber-50 border-amber-300 text-amber-900', dot: 'bg-amber-500' },
  { fill: '#FFE4E6', stroke: '#E11D48', text: '#881337', bg: 'bg-rose-50 border-rose-300 text-rose-900', dot: 'bg-rose-500' },
  { fill: '#E0F2FE', stroke: '#0284C7', text: '#0C4A6E', bg: 'bg-sky-50 border-sky-300 text-sky-900', dot: 'bg-sky-500' },
  { fill: '#CCFBF1', stroke: '#0D9488', text: '#134E4A', bg: 'bg-teal-50 border-teal-300 text-teal-900', dot: 'bg-teal-600' },
  { fill: '#E0E7FF', stroke: '#4F46E5', text: '#312E81', bg: 'bg-indigo-50 border-indigo-300 text-indigo-900', dot: 'bg-indigo-600' },
  { fill: '#FFEDD5', stroke: '#EA580C', text: '#7C2D12', bg: 'bg-orange-50 border-orange-300 text-orange-900', dot: 'bg-orange-500' },
  { fill: '#ECFCCB', stroke: '#65A30D', text: '#365314', bg: 'bg-lime-50 border-lime-300 text-lime-900', dot: 'bg-lime-600' },
  { fill: '#CFFAFE', stroke: '#0891B2', text: '#164E63', bg: 'bg-cyan-50 border-cyan-300 text-cyan-900', dot: 'bg-cyan-600' },
];

export function getSlotStyle(colorIdx: number | undefined) {
  if (colorIdx === undefined) {
    return {
      fill: '#FFFFFF',
      stroke: '#94A3B8',
      text: '#334155',
      bg: 'bg-slate-50 border-slate-200 text-slate-700',
      dot: 'bg-slate-400',
    };
  }
  return SLOT_COLORS[colorIdx % SLOT_COLORS.length];
}

const ALGO_TAB_COLORS: Record<AlgorithmId, string> = {
  graph: 'bg-sky-600 text-white shadow-xs',
  dsatur: 'bg-blue-600 text-white shadow-xs',
  rooms: 'bg-emerald-600 text-white shadow-xs',
  invigilators: 'bg-amber-600 text-white shadow-xs',
  seating: 'bg-teal-600 text-white shadow-xs',
};

export const AlgorithmTraceView: React.FC<AlgorithmTraceViewProps> = ({
  result,
  activePresetId,
  onSelectPreset,
  onOpenInputs,
}) => {
  const [activeAlgo, setActiveAlgo] = useState<AlgorithmId>('dsatur');
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(950);

  const traceLength =
    activeAlgo === 'graph'
      ? result.graphTrace.length
      : activeAlgo === 'dsatur'
        ? result.dsaturTrace.length
        : activeAlgo === 'rooms'
          ? result.roomTrace.length
          : activeAlgo === 'invigilators'
            ? result.invigilatorTrace.length
            : result.seatingTrace.length;

  const safeStepIdx = Math.min(stepIndex, Math.max(0, traceLength - 1));

  useEffect(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, [activeAlgo, result]);

  useEffect(() => {
    if (!isPlaying) return;
    if (safeStepIdx >= traceLength - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(traceLength - 1, prev + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeStepIdx, traceLength, speedMs]);

  const meta = ALGORITHM_META[activeAlgo];

  const currentGraphStep = result.graphTrace[safeStepIdx] ?? result.graphTrace[0];
  const currentDsaturStep = result.dsaturTrace[safeStepIdx] ?? result.dsaturTrace[0];
  const currentRoomStep = result.roomTrace[safeStepIdx] ?? result.roomTrace[0];
  const currentInvigStep = result.invigilatorTrace[safeStepIdx] ?? result.invigilatorTrace[0];
  const currentSeatingStep = result.seatingTrace[safeStepIdx] ?? result.seatingTrace[0];

  const currentStepInfo =
    activeAlgo === 'graph'
      ? currentGraphStep
      : activeAlgo === 'dsatur'
        ? currentDsaturStep
        : activeAlgo === 'rooms'
          ? currentRoomStep
          : activeAlgo === 'invigilators'
            ? currentInvigStep
            : currentSeatingStep;

  const activeLines = currentStepInfo?.activeLines ?? [];

  const activePreset = DATASET_PRESETS.find((p) => p.id === activePresetId);
  const currentConfig = activePreset?.config ?? {
    examDays: 4,
    slotsPerDay: 2,
    minStudyGap: 1,
    enforceStudyGap: true,
    slotNames: ['Morning', 'Afternoon', 'Evening'],
  };

  const usedColorEntries = Object.entries(
    currentDsaturStep?.nodeColors ?? {}
  ).reduce<Array<{ color: number; label: string }>>((acc, [, c]) => {
    if (!acc.some((x) => x.color === c)) {
      acc.push({ color: c, label: formatSlotLabel(c, currentConfig).slotLabel });
    }
    return acc;
  }, []).sort((a, b) => a.color - b.color);

  return (
    <div className="space-y-5">
      {/* Header & Algorithm Stage Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-sky-200/70 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Step-by-Step Algorithm Execution Trace
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Step through every phase of the scheduling pipeline with synchronized pseudocode and live visual state.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-white rounded-xl border border-slate-200 overflow-x-auto max-w-full shadow-2xs">
          {(['graph', 'dsatur', 'rooms', 'invigilators', 'seating'] as AlgorithmId[]).map(
            (id, idx) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveAlgo(id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeAlgo === id
                    ? ALGO_TAB_COLORS[id]
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {idx + 1}. {ALGORITHM_META[id].shortName}
              </button>
            )
          )}
        </div>
      </div>

      {/* Quick Template & Input Switcher Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-sky-200/80 rounded-xl px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label htmlFor="trace-template-select" className="font-semibold text-slate-700">
            Active Dataset Template:
          </label>
          <select
            id="trace-template-select"
            value={activePresetId}
            onChange={(e) => {
              if (e.target.value !== 'custom') {
                onSelectPreset(e.target.value);
              }
            }}
            className="px-2.5 py-1.5 text-xs font-medium bg-sky-50/70 border border-sky-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {DATASET_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name} ({preset.summary})
              </option>
            ))}
            {activePresetId === 'custom' && (
              <option value="custom">Custom Modified Dataset</option>
            )}
          </select>
        </div>

        <button
          type="button"
          onClick={onOpenInputs}
          className="px-3.5 py-1.5 text-xs font-semibold text-blue-700 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors whitespace-nowrap"
        >
          Change User Inputs / Upload CSV
        </button>
      </div>

      {/* Playback Control Deck */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIndex(0);
              }}
              title="Reset to Step 0"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={safeStepIdx <= 0}
              onClick={() => {
                setIsPlaying(false);
                setStepIndex((s) => Math.max(0, s - 1));
              }}
              title="Previous Step"
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => {
                if (safeStepIdx >= traceLength - 1) {
                  setStepIndex(0);
                  setIsPlaying(true);
                } else {
                  setIsPlaying((p) => !p);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-sky-500 rounded-lg hover:from-blue-700 hover:to-sky-600 shadow-xs transition-all"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : safeStepIdx >= traceLength - 1 ? 'Replay' : 'Play'}
            </button>
            <button
              type="button"
              disabled={safeStepIdx >= traceLength - 1}
              onClick={() => {
                setIsPlaying(false);
                setStepIndex((s) => Math.min(traceLength - 1, s + 1));
              }}
              title="Next Step"
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-colors"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIndex(Math.max(0, traceLength - 1));
              }}
              title="Jump to Final Result"
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Final
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <span>Speed:</span>
              {[
                { label: '0.5×', ms: 1600 },
                { label: '1×', ms: 950 },
                { label: '2×', ms: 420 },
              ].map((sp) => (
                <button
                  key={sp.label}
                  type="button"
                  onClick={() => setSpeedMs(sp.ms)}
                  className={`px-2 py-1 rounded text-xs font-mono transition-colors ${
                    speedMs === sp.ms
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
            <div className="text-xs font-mono font-semibold text-blue-700 tabular-nums">
              Step {safeStepIdx + 1} / {traceLength}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={Math.max(0, traceLength - 1)}
            value={safeStepIdx}
            onChange={(e) => {
              setIsPlaying(false);
              setStepIndex(Number(e.target.value));
            }}
            aria-label="Algorithm step scrubber"
            className="w-full accent-blue-600"
          />
        </div>

        {currentStepInfo && (
          <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <span className="text-sm font-semibold text-slate-900">
                {currentStepInfo.title}
              </span>
              <p className="text-xs text-slate-600 mt-0.5">{currentStepInfo.description}</p>
            </div>
          </div>
        )}
      </div>

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT VISUAL STAGE */}
        <div className="lg:col-span-7 space-y-5">
          {/* STAGE 1: CONFLICT GRAPH VISUALIZATION */}
          {activeAlgo === 'graph' && currentGraphStep && (
            <div className="bg-white border border-sky-200/80 rounded-xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <span className="text-sm font-semibold text-slate-900">
                  Live Conflict Graph Canvas
                </span>
                <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                  <span className="text-sky-700 font-semibold">
                    Vertices |V|: {currentGraphStep.metrics.vertices}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="text-blue-700 font-semibold">
                    Edges |E|: {currentGraphStep.metrics.edges}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="text-emerald-700 font-semibold">
                    Density: {(currentGraphStep.metrics.density * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="w-full overflow-hidden rounded-lg bg-gradient-to-br from-sky-50/80 via-white to-indigo-50/50 border border-sky-200/70">
                <svg viewBox="0 0 640 410" className="w-full h-auto block">
                  <defs>
                    <pattern id="gridDotsGraph" width="24" height="24" patternUnits="userSpaceOnUse">
                      <circle cx="2" cy="2" r="1" fill="#BAE6FD" />
                    </pattern>
                  </defs>
                  <rect width="640" height="410" fill="url(#gridDotsGraph)" />

                  {currentGraphStep.edgesSnapshot.map((edge) => {
                    const u = currentGraphStep.nodesSnapshot.find((n) => n.id === edge.source);
                    const v = currentGraphStep.nodesSnapshot.find((n) => n.id === edge.target);
                    if (!u || !v) return null;
                    const isHighlighted = currentGraphStep.highlightedEdges.some(
                      (he) =>
                        (he.source === edge.source && he.target === edge.target) ||
                        (he.source === edge.target && he.target === edge.source)
                    );
                    const mx = (u.x + v.x) / 2;
                    const my = (u.y + v.y) / 2;
                    return (
                      <g key={`${edge.source}-${edge.target}`}>
                        <line
                          x1={u.x}
                          y1={u.y}
                          x2={v.x}
                          y2={v.y}
                          stroke={isHighlighted ? '#0284C7' : '#94A3B8'}
                          strokeOpacity={isHighlighted ? 1 : 0.45}
                          strokeWidth={isHighlighted ? 3.2 : Math.min(3, 1.2 + edge.weight * 0.25)}
                        />
                        <rect
                          x={mx - 10}
                          y={my - 9}
                          width={20}
                          height={18}
                          rx={4}
                          fill={isHighlighted ? '#0284C7' : '#FFFFFF'}
                          stroke={isHighlighted ? '#0369A1' : '#CBD5E1'}
                          strokeWidth={1}
                        />
                        <text
                          x={mx}
                          y={my + 4}
                          textAnchor="middle"
                          fontSize="10"
                          fontFamily="IBM Plex Mono, monospace"
                          fontWeight="600"
                          fill={isHighlighted ? '#FFFFFF' : '#334155'}
                        >
                          {edge.weight}
                        </text>
                      </g>
                    );
                  })}

                  {currentGraphStep.nodesSnapshot.map((node, nIdx) => {
                    const active = currentGraphStep.highlightedSubjects.includes(node.id);
                    const nodeStyle = getSlotStyle(nIdx);
                    return (
                      <g key={node.id}>
                        {active && (
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={33}
                            fill="none"
                            stroke="#0284C7"
                            strokeWidth={2.5}
                            strokeDasharray="4 3"
                          />
                        )}
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={26}
                          fill={active ? '#0284C7' : nodeStyle.fill}
                          stroke={active ? '#0369A1' : nodeStyle.stroke}
                          strokeWidth={active ? 2.5 : 1.8}
                        />
                        <text
                          x={node.x}
                          y={node.y - 2}
                          textAnchor="middle"
                          fontSize="12"
                          fontFamily="IBM Plex Mono, monospace"
                          fontWeight="700"
                          fill={active ? '#FFFFFF' : nodeStyle.text}
                        >
                          {node.id}
                        </text>
                        <text
                          x={node.x}
                          y={node.y + 12}
                          textAnchor="middle"
                          fontSize="9"
                          fontFamily="DM Sans, sans-serif"
                          fill={active ? '#E0F2FE' : nodeStyle.text}
                        >
                          n={node.enrollment}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-700 mb-2">
                  Conflict Edges (Shared Students)
                </h3>
                <div className="max-h-44 overflow-y-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-sky-50/70 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="px-3 py-2">Subject Pair</th>
                        <th className="px-3 py-2 text-right">Shared Students</th>
                        <th className="px-3 py-2">Sample IDs</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {currentGraphStep.edgesSnapshot.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="px-3 py-4 text-center text-slate-500">
                            No conflict edges created yet. Advance to Step 2.
                          </td>
                        </tr>
                      ) : (
                        currentGraphStep.edgesSnapshot.map((e) => (
                          <tr key={`${e.source}-${e.target}`} className="hover:bg-sky-50/40">
                            <td className="px-3 py-1.5 font-mono font-semibold text-sky-900">
                              {e.source} ↔ {e.target}
                            </td>
                            <td className="px-3 py-1.5 text-right font-mono font-semibold tabular-nums text-blue-700">
                              {e.weight}
                            </td>
                            <td className="px-3 py-1.5 font-mono text-slate-500 truncate max-w-[200px]">
                              {e.sharedStudents.slice(0, 6).join(', ')}
                              {e.sharedStudents.length > 6 ? '…' : ''}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: DSATUR GRAPH COLORING VISUALIZATION */}
          {activeAlgo === 'dsatur' && currentDsaturStep && (
            <div className="bg-white border border-blue-200/80 rounded-xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <span className="text-sm font-semibold text-slate-900">
                  DSATUR Coloring Canvas
                </span>
                <div className="flex items-center gap-3 text-xs text-slate-600 font-mono tabular-nums">
                  <span>
                    Colored: {Object.keys(currentDsaturStep.nodeColors).length} /{' '}
                    {result.conflictGraph.vertexCount}
                  </span>
                  {currentDsaturStep.assignedSlotLabel && (
                    <>
                      <span>·</span>
                      <span className="text-blue-700 font-semibold">
                        Assigned → {currentDsaturStep.assignedSlotLabel}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="w-full overflow-hidden rounded-lg bg-gradient-to-br from-blue-50/70 via-white to-emerald-50/40 border border-blue-200/70">
                <svg viewBox="0 0 640 410" className="w-full h-auto block">
                  <defs>
                    <pattern id="gridDotsDsatur" width="24" height="24" patternUnits="userSpaceOnUse">
                      <circle cx="2" cy="2" r="1" fill="#BFDBFE" />
                    </pattern>
                  </defs>
                  <rect width="640" height="410" fill="url(#gridDotsDsatur)" />

                  {result.conflictGraph.edges.map((edge) => {
                    const u = result.conflictGraph.nodes.find((n) => n.id === edge.source);
                    const v = result.conflictGraph.nodes.find((n) => n.id === edge.target);
                    if (!u || !v) return null;
                    const touchesSelected =
                      currentDsaturStep.selectedNode === edge.source ||
                      currentDsaturStep.selectedNode === edge.target;
                    return (
                      <line
                        key={`${edge.source}-${edge.target}`}
                        x1={u.x}
                        y1={u.y}
                        x2={v.x}
                        y2={v.y}
                        stroke={touchesSelected ? '#2563EB' : '#94A3B8'}
                        strokeOpacity={touchesSelected ? 1 : 0.4}
                        strokeWidth={touchesSelected ? 2.6 : 1.3}
                      />
                    );
                  })}

                  {result.conflictGraph.nodes.map((node) => {
                    const colorVal = currentDsaturStep.nodeColors[node.id];
                    const style = getSlotStyle(colorVal);
                    const isSelected = currentDsaturStep.selectedNode === node.id;
                    const sat = currentDsaturStep.nodeSaturations[node.id] ?? 0;
                    return (
                      <g key={node.id}>
                        {isSelected && (
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={35}
                            fill="none"
                            stroke="#2563EB"
                            strokeWidth={2.5}
                            strokeDasharray="5 3"
                          />
                        )}
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={27}
                          fill={style.fill}
                          stroke={isSelected ? '#1D4ED8' : style.stroke}
                          strokeWidth={isSelected ? 3 : 2}
                        />
                        <text
                          x={node.x}
                          y={node.y - 3}
                          textAnchor="middle"
                          fontSize="12"
                          fontFamily="IBM Plex Mono, monospace"
                          fontWeight="700"
                          fill={style.text}
                        >
                          {node.id}
                        </text>
                        <text
                          x={node.x}
                          y={node.y + 11}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontFamily="IBM Plex Mono, monospace"
                          fontWeight="600"
                          fill={style.text}
                        >
                          {colorVal !== undefined ? `C${colorVal}` : `sat:${sat}`}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Assigned Slot Color Key */}
              {usedColorEntries.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                  <span className="font-semibold text-slate-600">Assigned Slot Key:</span>
                  {usedColorEntries.map((entry) => {
                    const style = getSlotStyle(entry.color);
                    return (
                      <span
                        key={entry.color}
                        className="inline-flex items-center gap-1.5 font-mono text-slate-700"
                      >
                        <span
                          className="w-3 h-3 rounded-xs border"
                          style={{ backgroundColor: style.fill, borderColor: style.stroke }}
                        />
                        <span>
                          C{entry.color} = {entry.label}
                        </span>
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Candidate Priority Queue & Constraint Check */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-semibold text-slate-700 mb-2">
                    Uncolored Candidate Priority Queue
                  </h3>
                  <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-blue-50/70 border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="px-3 py-1.5">Subject</th>
                          <th className="px-3 py-1.5 text-right">Sat</th>
                          <th className="px-3 py-1.5 text-right">Deg</th>
                          <th className="px-3 py-1.5 text-right">Enr</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {currentDsaturStep.candidates.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-3 py-4 text-center text-slate-500">
                              All subjects have been colored.
                            </td>
                          </tr>
                        ) : (
                          currentDsaturStep.candidates.map((cand) => {
                            const isPicked = cand.id === currentDsaturStep.selectedNode;
                            return (
                              <tr
                                key={cand.id}
                                className={isPicked ? 'bg-blue-100/80 font-semibold text-blue-950' : ''}
                              >
                                <td className="px-3 py-1.5 font-mono">
                                  {isPicked ? '→ ' : ''}
                                  {cand.id}
                                </td>
                                <td className="px-3 py-1.5 text-right font-mono tabular-nums">
                                  {cand.saturation}
                                </td>
                                <td className="px-3 py-1.5 text-right font-mono tabular-nums">
                                  {cand.degree}
                                </td>
                                <td className="px-3 py-1.5 text-right font-mono tabular-nums">
                                  {cand.enrollment}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-slate-700">
                    Slot Color Selection Decision
                  </h3>
                  <div className="border border-blue-200/80 bg-blue-50/30 rounded-lg p-3 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Selected Vertex:</span>
                      <span className="font-mono font-semibold text-slate-900">
                        {currentDsaturStep.selectedNode ?? '—'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Forbidden (Neighbor Colors):</span>
                      <span className="font-mono font-semibold text-rose-700">
                        {currentDsaturStep.forbiddenColors.length > 0
                          ? currentDsaturStep.forbiddenColors.map((c) => `C${c}`).join(', ')
                          : 'None'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Gap-Blocked Colors:</span>
                      <span className="font-mono font-semibold text-amber-700">
                        {currentDsaturStep.gapBlockedColors.length > 0
                          ? currentDsaturStep.gapBlockedColors.map((c) => `C${c}`).join(', ')
                          : 'None'}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-blue-200/60 pt-2">
                      <span className="text-slate-700 font-semibold">Chosen Slot Color:</span>
                      <span className="font-mono font-bold text-emerald-700">
                        {currentDsaturStep.assignedColor !== null
                          ? `C${currentDsaturStep.assignedColor} (${currentDsaturStep.assignedSlotLabel})`
                          : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 3: ROOM ALLOCATION (FFD) VISUALIZATION */}
          {activeAlgo === 'rooms' && currentRoomStep && (
            <div className="bg-white border border-emerald-200/80 rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-sm font-semibold text-slate-900">
                  First-Fit Decreasing Room Scan
                </span>
                <span className="text-xs font-mono font-semibold text-emerald-700">
                  {currentRoomStep.currentSubject
                    ? `Exam: ${currentRoomStep.currentSubject} (${currentRoomStep.currentStudentCount} students)`
                    : 'Sorted Queue Overview'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-semibold text-slate-700 mb-2">
                    1. Descending Enrollment Queue
                  </h3>
                  <div className="border border-slate-200 rounded-lg max-h-64 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-emerald-50/70 border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="px-3 py-1.5">Subject</th>
                          <th className="px-3 py-1.5 text-right">Size</th>
                          <th className="px-3 py-1.5">Room</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {currentRoomStep.sortedQueue.map((item) => {
                          const active = item.subject === currentRoomStep.currentSubject;
                          return (
                            <tr
                              key={item.subject}
                              className={active ? 'bg-emerald-100/80 font-semibold text-emerald-950' : ''}
                            >
                              <td className="px-3 py-1.5 font-mono">
                                {active ? '→ ' : ''}
                                {item.subject}
                              </td>
                              <td className="px-3 py-1.5 text-right font-mono tabular-nums">
                                {item.studentCount}
                              </td>
                              <td className="px-3 py-1.5 font-mono text-slate-700">
                                {item.assignedRoom ?? 'Pending'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-700 mb-2">
                    2. Room Capacity Evaluation
                  </h3>
                  <div className="space-y-2.5">
                    {currentRoomStep.evaluatedRooms.map((rm) => {
                      const pct =
                        currentRoomStep.currentStudentCount > 0 && rm.capacity > 0
                          ? Math.min(
                              100,
                              Math.round((currentRoomStep.currentStudentCount / rm.capacity) * 100)
                            )
                          : 0;
                      const statusText = rm.selected
                        ? 'Selected'
                        : rm.occupiedInSlot
                          ? 'Occupied in slot'
                          : !rm.fitsCapacity && currentRoomStep.currentSubject
                            ? 'Insufficient seats'
                            : 'Available';
                      return (
                        <div
                          key={rm.roomName}
                          className={`p-2.5 rounded-lg border text-xs ${
                            rm.selected
                              ? 'border-emerald-400 bg-emerald-50/70'
                              : 'border-slate-200 bg-slate-50/50'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-mono font-semibold text-slate-900">
                              {rm.roomName} (cap {rm.capacity})
                            </span>
                            <span
                              className={`font-semibold ${
                                rm.selected
                                  ? 'text-emerald-700'
                                  : rm.occupiedInSlot
                                    ? 'text-amber-700'
                                    : !rm.fitsCapacity && currentRoomStep.currentSubject
                                      ? 'text-rose-700'
                                      : 'text-slate-500'
                              }`}
                            >
                              {statusText}
                            </span>
                          </div>
                          <div className="h-2 w-full bg-slate-200/80 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                rm.selected ? 'bg-emerald-500' : 'bg-slate-400'
                              }`}
                              style={{ width: rm.selected ? `${pct}%` : '0%' }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 4: INVIGILATOR ALLOCATION VISUALIZATION */}
          {activeAlgo === 'invigilators' && currentInvigStep && (
            <div className="bg-white border border-amber-200/80 rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-sm font-semibold text-slate-900">
                  Teacher Workload Balancing (Minimum Load Next)
                </span>
                <span className="text-xs font-mono font-semibold text-amber-700">
                  {currentInvigStep.currentSession
                    ? `${currentInvigStep.currentSession.subject} · ${currentInvigStep.currentSession.roomName}`
                    : 'All Sessions'}
                </span>
              </div>

              <div className="space-y-2.5">
                {currentInvigStep.teacherLoads.map((tl) => {
                  const pct = Math.min(100, Math.round((tl.duties / Math.max(1, tl.maxDuties)) * 100));
                  const stateLabel = tl.selected
                    ? 'Assigned (Min Load)'
                    : tl.busyInSlot
                      ? 'Busy in slot'
                      : tl.duties >= tl.maxDuties
                        ? 'At max limit'
                        : 'Eligible';
                  return (
                    <div
                      key={tl.teacherId}
                      className={`p-3 rounded-lg border text-xs ${
                        tl.selected
                          ? 'border-amber-400 bg-amber-50/70'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <div>
                          <span className="font-mono font-semibold text-slate-900">
                            {tl.teacherId}
                          </span>
                          <span className="mx-1.5 text-slate-300">·</span>
                          <span className="font-medium text-slate-800">{tl.name}</span>
                          <span className="mx-1.5 text-slate-300">·</span>
                          <span className="text-slate-500">{tl.department}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-semibold ${
                              tl.selected
                                ? 'text-amber-700'
                                : tl.busyInSlot
                                  ? 'text-rose-700'
                                  : tl.duties >= tl.maxDuties
                                    ? 'text-slate-500'
                                    : 'text-emerald-700'
                            }`}
                          >
                            {stateLabel}
                          </span>
                          <span className="font-mono tabular-nums font-semibold text-slate-900">
                            {tl.duties} / {tl.maxDuties}
                          </span>
                        </div>
                      </div>
                      <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            tl.selected ? 'bg-amber-500' : 'bg-sky-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STAGE 5: SEATING ARRANGEMENT VISUALIZATION */}
          {activeAlgo === 'seating' && currentSeatingStep && (
            <div className="bg-white border border-teal-200/80 rounded-xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <span className="text-sm font-semibold text-slate-900">
                  Room {currentSeatingStep.currentRoomName ?? '—'} ·{' '}
                  {currentSeatingStep.currentSubject ?? '—'}
                </span>
                <span className="text-xs font-mono font-semibold text-teal-700 tabular-nums">
                  Placed: {currentSeatingStep.seatsPlacedInRoom.length} /{' '}
                  {currentSeatingStep.totalStudentsInExam} students (Cap{' '}
                  {currentSeatingStep.roomCapacity})
                </span>
              </div>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {Array.from({ length: currentSeatingStep.benches }).map((_, bIdx) => {
                  const benchNum = bIdx + 1;
                  return (
                    <div
                      key={benchNum}
                      className="flex items-center gap-3 p-2 rounded-lg bg-teal-50/40 border border-teal-200/60"
                    >
                      <span className="w-16 text-xs font-mono font-semibold text-teal-800 shrink-0 tabular-nums">
                        Bench {benchNum}
                      </span>
                      <div
                        className="flex-1 grid gap-2"
                        style={{
                          gridTemplateColumns: `repeat(${Math.max(
                            1,
                            currentSeatingStep.seatsPerBench
                          )}, minmax(0, 1fr))`,
                        }}
                      >
                        {Array.from({ length: currentSeatingStep.seatsPerBench }).map((__, sIdx) => {
                          const seatNum = sIdx + 1;
                          const assigned = currentSeatingStep.seatsPlacedInRoom.find(
                            (p) => p.bench === benchNum && p.seat === seatNum
                          );
                          const isCurrent =
                            assigned &&
                            assigned.studentId === currentSeatingStep.currentStudentId;
                          return (
                            <div
                              key={seatNum}
                              className={`px-2.5 py-2 rounded-md border text-center text-xs font-mono transition-colors ${
                                isCurrent
                                  ? 'bg-blue-600 border-blue-700 text-white font-semibold shadow-xs'
                                  : assigned
                                    ? 'bg-sky-50 border-sky-300 text-sky-900 font-semibold'
                                    : 'bg-white border-dashed border-slate-300 text-slate-400'
                              }`}
                            >
                              {assigned ? assigned.studentId : `S${seatNum} Empty`}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {currentSeatingStep.overflowStudents.length > 0 && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  <span className="font-semibold">Overflow Students (Unseated): </span>
                  <span className="font-mono">
                    {currentSeatingStep.overflowStudents.join(', ')}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT PSEUDOCODE & ALGORITHM METADATA DECK */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">{meta.name}</h2>
              <div className="text-xs font-mono font-medium text-blue-700 mt-0.5">
                Complexity: {meta.complexity}
              </div>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{meta.purpose}</p>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <div className="text-xs font-semibold text-slate-700 mb-2">
                Synchronized Pseudocode
              </div>
              <div className="rounded-lg bg-slate-900 border border-slate-800 overflow-x-auto py-2.5">
                {meta.pseudocode.map((line, i) => {
                  const lineNum = i + 1;
                  const isActive = activeLines.includes(lineNum);
                  return (
                    <div
                      key={lineNum}
                      className={`flex items-start px-3 py-1 text-xs font-mono leading-5 transition-colors ${
                        isActive
                          ? 'bg-sky-500/25 text-white font-semibold'
                          : 'text-slate-300'
                      }`}
                    >
                      <span
                        className={`w-7 shrink-0 select-none tabular-nums ${
                          isActive ? 'text-sky-300 font-bold' : 'text-slate-500'
                        }`}
                      >
                        {isActive ? '→' : lineNum}
                      </span>
                      <span className="whitespace-pre">{line}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Final Output Snapshot */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-800">
              Pipeline Output Summary
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-lg bg-blue-50/70 border border-blue-200/80">
                <div className="text-blue-800 font-medium">Total Slots Used</div>
                <div className="text-base font-semibold text-blue-950 font-mono tabular-nums mt-0.5">
                  {result.totalSlotsUsed}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-sky-50/70 border border-sky-200/80">
                <div className="text-sky-800 font-medium">Conflict Graph Edges</div>
                <div className="text-base font-semibold text-sky-950 font-mono tabular-nums mt-0.5">
                  {result.conflictGraph.edgeCount}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200/80">
                <div className="text-emerald-800 font-medium">Avg Room Utilization</div>
                <div className="text-base font-semibold text-emerald-950 font-mono tabular-nums mt-0.5">
                  {result.quality.averageRoomUtilization.toFixed(1)}%
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/80">
                <div className="text-amber-800 font-medium">Quality Score</div>
                <div className="text-base font-semibold text-amber-950 font-mono tabular-nums mt-0.5">
                  {result.quality.overallScore} / 100
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
