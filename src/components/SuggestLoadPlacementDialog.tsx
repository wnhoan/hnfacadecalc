import * as React from 'react';
import { useState, useMemo } from 'react';
import { 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Zap, 
  Check, 
  ArrowRight, 
  TrendingDown, 
  Layers, 
  Sliders, 
  Info, 
  Sparkles,
  Maximize2
} from 'lucide-react';
import { 
  OptimizedPlacementSuggestion, 
  evaluatePointLoadAtPosition,
  BeamProperties,
  Load,
  Combination
} from '@/lib/structural-logic';
import { cn } from '@/lib/utils';

interface SuggestLoadPlacementDialogProps {
  suggestion: OptimizedPlacementSuggestion | null;
  beamProps: BeamProperties;
  loads: Load[];
  activeCombination: Combination;
  unitSystem: 'metric' | 'imperial';
  u: {
    length: string;
    force: string;
    moment: string;
    stress: string;
  };
  toDisplay: (val: number, type: any) => number;
  fromDisplay: (val: number, type: any) => number;
  onApply: (position: number, reductionPercent: number) => void;
  onClose: () => void;
}

export function SuggestLoadPlacementDialog({
  suggestion,
  beamProps,
  loads,
  activeCombination,
  unitSystem,
  u,
  toDisplay,
  fromDisplay,
  onApply,
  onClose
}: SuggestLoadPlacementDialogProps) {
  if (!suggestion) return null;

  // Selected position state (defaults to calculated optimum)
  const [selectedPos, setSelectedPos] = useState<number>(suggestion.optimizedPosition);
  const [activeTab, setActiveTab] = useState<'presets' | 'custom'>('presets');

  // Real-time evaluation for the selected position (if user moves slider or picks a preset)
  const selectedEval = useMemo(() => {
    if (Math.abs(selectedPos - suggestion.optimizedPosition) < 1e-3) {
      return {
        midSpanDeflection: suggestion.optimizedMidSpanDeflection,
        maxDeflection: suggestion.optimizedMaxDeflection,
        maxMoment: suggestion.optimizedMaxMoment,
        maxStress: suggestion.optimizedMaxStress,
        reductionPercent: suggestion.deflectionReductionPercent,
        curve: suggestion.optimizedCurve,
      };
    }

    const evalResult = evaluatePointLoadAtPosition(
      suggestion.targetLoadId,
      selectedPos,
      beamProps,
      loads,
      activeCombination,
      80
    );

    const currAbs = Math.abs(suggestion.currentMidSpanDeflection);
    const newAbs = Math.abs(evalResult.midSpanDeflection);
    const reductionPercent = currAbs > 1e-4 ? ((currAbs - newAbs) / currAbs) * 100 : 0;

    // Resample curve
    const curveSamples = 40;
    const curve: { x: number; deflection: number }[] = [];
    const len = beamProps.length;
    for (let k = 0; k <= curveSamples; k++) {
      const targetX = (len * k) / curveSamples;
      const optIdx = Math.min(
        Math.round((targetX / len) * (evalResult.points.length - 1)),
        evalResult.points.length - 1
      );
      curve.push({ x: targetX, deflection: evalResult.points[optIdx]?.deflection ?? 0 });
    }

    return {
      midSpanDeflection: evalResult.midSpanDeflection,
      maxDeflection: evalResult.maxDeflection,
      maxMoment: evalResult.maxMoment,
      maxStress: evalResult.maxStress,
      reductionPercent: Number(reductionPercent.toFixed(1)),
      curve,
    };
  }, [selectedPos, suggestion, beamProps, loads, activeCombination]);

  const length = beamProps.length;
  const currentPos = suggestion.currentPosition;
  const currentMidDefl = suggestion.currentMidSpanDeflection;
  const selectedMidDefl = selectedEval.midSpanDeflection;
  const reductionPercent = selectedEval.reductionPercent;

  // Format moments
  const formatMoment = (nmm: number) => {
    if (unitSystem === 'metric') {
      return `${(nmm / 1000000).toFixed(2)} kNm`;
    }
    return `${(toDisplay(nmm, 'moment') / 12).toFixed(1)} lb-ft`;
  };

  // SVG Deflection Visualizer Coordinates
  const svgWidth = 560;
  const svgHeight = 160;
  const paddingX = 40;
  const paddingY = 30;
  const graphWidth = svgWidth - 2 * paddingX;
  const graphHeight = svgHeight - 2 * paddingY;
  const zeroY = paddingY + 20;

  // Scaling deflection to fit SVG
  const maxDeflMagnitude = Math.max(
    ...suggestion.currentCurve.map(p => Math.abs(p.deflection)),
    ...selectedEval.curve.map(p => Math.abs(p.deflection)),
    0.05
  );

  const getSvgX = (x: number) => paddingX + (x / length) * graphWidth;
  const getSvgY = (defl: number) => zeroY + (defl / maxDeflMagnitude) * (graphHeight - 20);

  // Generate path data
  const currentPath = suggestion.currentCurve
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${getSvgX(p.x).toFixed(1)} ${getSvgY(p.deflection).toFixed(1)}`)
    .join(' ');

  const optimizedPath = selectedEval.curve
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${getSvgX(p.x).toFixed(1)} ${getSvgY(p.deflection).toFixed(1)}`)
    .join(' ');

  const midX = length / 2;
  const currentMidDeflSvgY = getSvgY(currentMidDefl);
  const selectedMidDeflSvgY = getSvgY(selectedMidDefl);

  return (
    <DialogContent className="max-w-2xl bg-white border border-slate-200 shadow-2xl rounded-2xl p-0 max-h-[92vh] flex flex-col overflow-hidden">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 p-5 text-white relative shrink-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/15 blur-3xl -translate-y-1/2 translate-x-1/3 rounded-full" />
        <div className="absolute bottom-0 left-1/4 w-36 h-36 bg-amber-500/10 blur-2xl translate-y-1/2 rounded-full" />
        
        <DialogHeader className="relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="bg-gradient-to-br from-amber-400 to-amber-600 p-2 rounded-xl text-slate-950 shadow-md shadow-amber-950/30">
                <Zap className="w-5 h-5 fill-slate-950 text-slate-950" />
              </div>
              <div>
                <DialogTitle className="text-lg sm:text-xl font-black tracking-tight text-white flex items-center gap-2">
                  Point Load Placement Optimizer
                </DialogTitle>
                <DialogDescription className="text-slate-400 text-xs mt-0.5">
                  Minimizes flexural mid-span deflection ($x = L/2$) for optimal structural performance
                </DialogDescription>
              </div>
            </div>
            <Badge variant="outline" className="hidden sm:inline-flex border-blue-400/40 text-blue-300 bg-blue-950/60 text-[10px] uppercase font-bold tracking-wider">
              {beamProps.supportCondition?.replace('_', ' ')}
            </Badge>
          </div>
        </DialogHeader>
      </div>

      <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1 text-slate-800">
        {/* Recommended Hero Box */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50/80 to-indigo-50/50 border border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Recommended Position
              </span>
              {reductionPercent > 0 && (
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <TrendingDown className="w-3 h-3" />
                  {reductionPercent.toFixed(1)}% Deflection Reduction
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2 pt-1">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {toDisplay(selectedPos, 'length').toFixed(unitSystem === 'metric' ? 0 : 2)}{' '}
                <span className="text-sm font-semibold text-slate-500">{u.length}</span>
              </div>
              <span className="text-xs text-slate-400 font-medium">
                (was {toDisplay(currentPos, 'length').toFixed(unitSystem === 'metric' ? 0 : 2)} {u.length})
              </span>
            </div>
            <p className="text-xs text-slate-600 max-w-md pt-0.5 leading-relaxed">
              {suggestion.rationale}
            </p>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-blue-100/80 gap-1.5 shrink-0">
            <Button
              type="button"
              size="sm"
              onClick={() => setSelectedPos(suggestion.optimizedPosition)}
              className="h-8 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs gap-1.5 px-3"
            >
              <Zap className="w-3.5 h-3.5 fill-white" />
              Reset to Optimum
            </Button>
            <span className="text-[10px] text-slate-400">
              Beam Span: {toDisplay(length, 'length').toFixed(0)} {u.length}
            </span>
          </div>
        </div>

        {/* Comparison Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {/* Mid-Span Deflection */}
          <div className="p-3 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-1">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Mid-Span Defl. (L/2)</span>
            <div className="flex items-baseline gap-1 text-slate-900">
              <span className="text-base font-black">
                {Math.abs(toDisplay(selectedMidDefl, 'length')).toFixed(3)}
              </span>
              <span className="text-[10px] font-semibold text-slate-500">{u.length}</span>
            </div>
            <div className="text-[10px] text-slate-500 flex items-center gap-1">
              <span className="line-through text-slate-400">{Math.abs(toDisplay(currentMidDefl, 'length')).toFixed(3)}</span>
              {reductionPercent > 0 && (
                <span className="text-emerald-600 font-bold">-{reductionPercent.toFixed(0)}%</span>
              )}
            </div>
          </div>

          {/* Max Span Deflection */}
          <div className="p-3 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-1">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Max Span Defl.</span>
            <div className="flex items-baseline gap-1 text-slate-900">
              <span className="text-base font-black">
                {toDisplay(selectedEval.maxDeflection, 'length').toFixed(3)}
              </span>
              <span className="text-[10px] font-semibold text-slate-500">{u.length}</span>
            </div>
            <div className="text-[10px] text-slate-500 flex items-center gap-1">
              <span className="line-through text-slate-400">{toDisplay(suggestion.currentMaxDeflection, 'length').toFixed(3)}</span>
            </div>
          </div>

          {/* Max Bending Moment */}
          <div className="p-3 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-1">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Max Moment</span>
            <div className="flex items-baseline gap-1 text-slate-900 truncate">
              <span className="text-base font-black truncate">
                {formatMoment(selectedEval.maxMoment)}
              </span>
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              Initial: {formatMoment(suggestion.currentMaxMoment)}
            </div>
          </div>

          {/* Max Stress */}
          <div className="p-3 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-1">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Max Stress</span>
            <div className="flex items-baseline gap-1 text-slate-900">
              <span className="text-base font-black">
                {selectedEval.maxStress.toFixed(1)}
              </span>
              <span className="text-[10px] font-semibold text-slate-500">MPa</span>
            </div>
            <div className="text-[10px] text-slate-400">
              Initial: {suggestion.currentMaxStress.toFixed(1)} MPa
            </div>
          </div>
        </div>

        {/* Visual Deflection Curve Comparison Diagram (SVG) */}
        <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/60 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700 flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-blue-600" />
              Flexural Deflection Comparison
            </span>
            <div className="flex items-center gap-3 text-[10px] font-semibold">
              <span className="flex items-center gap-1.5 text-rose-500">
                <span className="w-3 h-0.5 bg-rose-400 border-b border-dashed border-rose-500" />
                Current ({toDisplay(currentPos, 'length').toFixed(0)} {u.length})
              </span>
              <span className="flex items-center gap-1.5 text-blue-600">
                <span className="w-3 h-1 bg-blue-600 rounded-full" />
                Suggested ({toDisplay(selectedPos, 'length').toFixed(0)} {u.length})
              </span>
              <span className="flex items-center gap-1 text-slate-400">
                <span className="w-2 h-2 border-l border-slate-400" />
                Mid-Span (L/2)
              </span>
            </div>
          </div>

          <div className="w-full overflow-hidden bg-white rounded-lg border border-slate-200/80 p-2">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-36">
              {/* Baseline Beam */}
              <line
                x1={paddingX}
                y1={zeroY}
                x2={paddingX + graphWidth}
                y2={zeroY}
                stroke="#94a3b8"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Left Support Symbol */}
              <polygon
                points={`${paddingX - 6},${zeroY + 12} ${paddingX + 6},${zeroY + 12} ${paddingX},${zeroY}`}
                fill="#64748b"
              />
              <line
                x1={paddingX - 10}
                y1={zeroY + 13}
                x2={paddingX + 10}
                y2={zeroY + 13}
                stroke="#64748b"
                strokeWidth="1.5"
              />

              {/* Right Support Symbol */}
              <polygon
                points={`${paddingX + graphWidth - 6},${zeroY + 12} ${paddingX + graphWidth + 6},${zeroY + 12} ${paddingX + graphWidth},${zeroY}`}
                fill="#64748b"
              />
              <line
                x1={paddingX + graphWidth - 10}
                y1={zeroY + 13}
                x2={paddingX + graphWidth + 10}
                y2={zeroY + 13}
                stroke="#64748b"
                strokeWidth="1.5"
              />

              {/* Mid-span vertical guide */}
              <line
                x1={getSvgX(midX)}
                y1={paddingY}
                x2={getSvgX(midX)}
                y2={svgHeight - 10}
                stroke="#cbd5e1"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <text
                x={getSvgX(midX)}
                y={paddingY - 5}
                fontSize="9"
                fontWeight="bold"
                fill="#64748b"
                textAnchor="middle"
              >
                Mid-Span (x = {toDisplay(midX, 'length').toFixed(0)})
              </text>

              {/* Current Deflection Curve (Dashed Rose) */}
              <path
                d={currentPath}
                fill="none"
                stroke="#f43f5e"
                strokeWidth="2"
                strokeDasharray="4 3"
                opacity="0.85"
              />

              {/* Optimized Deflection Curve (Solid Blue) */}
              <path
                d={optimizedPath}
                fill="none"
                stroke="#2563eb"
                strokeWidth="2.5"
              />

              {/* Current Load Position Arrow */}
              <g transform={`translate(${getSvgX(currentPos)}, ${zeroY - 2})`}>
                <line x1="0" y1="-18" x2="0" y2="0" stroke="#f43f5e" strokeWidth="2.5" />
                <polygon points="-3.5,-5 3.5,-5 0,0" fill="#f43f5e" />
                <circle cx="0" cy="-20" r="3" fill="#f43f5e" />
              </g>

              {/* Selected Load Position Arrow */}
              <g transform={`translate(${getSvgX(selectedPos)}, ${zeroY - 2})`}>
                <line x1="0" y1="-24" x2="0" y2="0" stroke="#2563eb" strokeWidth="3" />
                <polygon points="-4.5,-6 4.5,-6 0,0" fill="#2563eb" />
                <circle cx="0" cy="-26" r="3.5" fill="#2563eb" />
              </g>

              {/* Mid-span Deflection Marker Dot */}
              <circle
                cx={getSvgX(midX)}
                cy={selectedMidDeflSvgY}
                r="4"
                fill="#2563eb"
                stroke="#ffffff"
                strokeWidth="2"
              />
              {Math.abs(selectedMidDeflSvgY - currentMidDeflSvgY) > 4 && (
                <circle
                  cx={getSvgX(midX)}
                  cy={currentMidDeflSvgY}
                  r="3.5"
                  fill="#f43f5e"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  opacity="0.8"
                />
              )}
            </svg>
          </div>
        </div>

        {/* Strategic Placement Presets & Manual Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              Strategic Placement Options
            </span>
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-[10px]">
              <button
                type="button"
                onClick={() => setActiveTab('presets')}
                className={cn(
                  "px-2 py-0.5 rounded-md font-bold transition-all",
                  activeTab === 'presets' ? "bg-white text-blue-600 shadow-2xs" : "text-slate-500 hover:text-slate-800"
                )}
              >
                Presets
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('custom')}
                className={cn(
                  "px-2 py-0.5 rounded-md font-bold transition-all",
                  activeTab === 'custom' ? "bg-white text-blue-600 shadow-2xs" : "text-slate-500 hover:text-slate-800"
                )}
              >
                Interactive Slider
              </button>
            </div>
          </div>

          {activeTab === 'presets' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {suggestion.options.map(opt => {
                const isSelected = Math.abs(selectedPos - opt.position) < 5;
                const isCalculatedOpt = opt.id === 'global_optimum';

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedPos(opt.position)}
                    className={cn(
                      "text-left p-2.5 rounded-xl border transition-all relative flex flex-col justify-between group",
                      isSelected
                        ? "border-blue-500 bg-blue-50/50 ring-1 ring-blue-500"
                        : "border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50/50"
                    )}
                  >
                    <div className="flex items-start justify-between gap-1 w-full">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-slate-900">{opt.label}</span>
                          {isCalculatedOpt && (
                            <span className="text-[8px] bg-amber-100 text-amber-800 font-black px-1.5 py-0.2 rounded uppercase">
                              Best
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 leading-tight">{opt.description}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-black text-slate-900 block">
                          {toDisplay(opt.position, 'length').toFixed(0)} {u.length}
                        </span>
                        {opt.reductionPercent > 0 ? (
                          <span className="text-[10px] font-bold text-emerald-600">
                            -{opt.reductionPercent}% defl.
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">Baseline</span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span className="flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-blue-600" />
                  Custom Position: <span className="font-black text-blue-700">{toDisplay(selectedPos, 'length').toFixed(0)} {u.length}</span>
                </span>
                <span className="text-[11px] text-slate-500">
                  Span: 0 to {toDisplay(length, 'length').toFixed(0)} {u.length}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max={length}
                step={unitSystem === 'metric' ? 10 : 0.5}
                value={selectedPos}
                onChange={(e) => setSelectedPos(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>0 mm (Left Support)</span>
                <span>{(length / 2).toFixed(0)} mm (Mid-Span)</span>
                <span>{length.toFixed(0)} mm (Right Support)</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <DialogFooter className="bg-slate-50 px-4 sm:px-6 py-3 border-t border-slate-200 flex flex-row items-center justify-between shrink-0">
        <DialogClose render={<Button variant="outline" size="sm" className="font-bold text-xs h-9">Cancel</Button>} />

        <Button
          type="button"
          size="sm"
          onClick={() => {
            onApply(selectedPos, reductionPercent);
            onClose();
          }}
          className="font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white gap-2 h-9 px-4 shadow-sm"
        >
          <Check className="w-4 h-4" />
          Apply Placement ({toDisplay(selectedPos, 'length').toFixed(0)} {u.length})
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
