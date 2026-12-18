import * as React from 'react';
import { Card, CardContent, CardTitle, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { 
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  AreaChart,
  Area,
  LineChart,
  Line,
  ResponsiveContainer,
  ReferenceLine,
  Label as RechartsLabel
} from 'recharts';
import { 
  Droplet as DropletIcon, 
  Link as LinkIcon, 
  Anchor as AnchorIcon, 
  Square as SquareIcon, 
  Activity as ActivityIcon, 
  Layout as LayoutIcon, 
  Scale as ScaleIcon, 
  AlertCircle as AlertCircleIcon 
} from 'lucide-react';
import { motion } from 'motion/react';
import { BeamDiagrams } from './BeamDiagrams';

export const SealantResultsView = ({
  results,
}: {
  results: any;
  unitSystem: string;
  t: any;
  u: any;
  toDisplay: (v: number, type: string) => number;
}) => {
  return (
    <div className="@container space-y-4">
      <Card className={cn(
        "shadow-sm bg-white border transition-colors",
        results.status === 'pass' ? "border-sky-200" : "border-red-200"
      )}>
        <CardContent className="p-4 sm:p-5 flex flex-col @md:flex-row @md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={cn(
              "p-2.5 rounded-xl text-white shrink-0",
              results.status === 'pass' ? "bg-sky-600" : "bg-red-600"
            )}>
              <DropletIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 uppercase tracking-tight">Structural Silicone Result</h3>
              <p className="text-[11px] text-slate-500 font-medium">ASTM C1135 / ASTM C1184 / GB 16776</p>
            </div>
          </div>
          <div className="flex items-center justify-between @md:justify-end gap-4 pt-2 @md:pt-0 border-t @md:border-t-0 border-slate-100">
            <div className="text-left @md:text-right">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Utilization</p>
              <p className={cn("text-xl font-black tabular-nums", (results.utilization ?? 0) > 1 ? "text-red-600" : "text-slate-900")}>
                {((results.utilization ?? 0) * 100).toFixed(1)}%
              </p>
            </div>
            <Badge variant={results.status === 'pass' ? 'outline' : 'destructive'} className={cn(
              "text-xs font-black uppercase px-3 py-1",
              results.status === 'pass' && "border-emerald-200 bg-emerald-50 text-emerald-700"
            )}>
              {results.status === 'pass' ? "PASS" : "FAIL"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 @md:grid-cols-3 gap-4">
        <Card className="p-4 shadow-sm border-slate-200 bg-white">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Req. Bite (Dynamic/Wind)</p>
          <p className="text-xl font-black text-slate-900 tabular-nums">{(results.biteDynamic ?? 0).toFixed(2)} <span className="text-xs font-bold text-slate-400">mm</span></p>
        </Card>
        <Card className="p-4 shadow-sm border-slate-200 bg-white">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Req. Bite (Static/Dead)</p>
          <p className="text-xl font-black text-slate-900 tabular-nums">{(results.biteStatic ?? 0).toFixed(2)} <span className="text-xs font-bold text-slate-400">mm</span></p>
        </Card>
        <Card className="p-4 shadow-sm border-sky-200 bg-sky-50/40">
          <p className="text-[10px] font-bold text-sky-700 uppercase tracking-wider mb-1">Recommended Bite Depth</p>
          <p className="text-xl font-black text-slate-900 tabular-nums">{Math.ceil(results.requiredBite ?? 0)} <span className="text-xs font-bold text-slate-500">mm</span></p>
        </Card>
      </div>
    </div>
  );
};

export const BracketResultsView = ({
  results,
}: {
  results: any;
  unitSystem: string;
  t: any;
  u: any;
  toDisplay: (v: number, type: string) => number;
}) => {
  return (
    <div className="@container space-y-4">
      <Card className={cn(
        "shadow-sm bg-white border transition-colors",
        results.status === 'pass' ? "border-slate-200" : "border-red-200"
      )}>
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col @md:flex-row @md:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className={cn(
                "p-2.5 rounded-xl text-white shrink-0",
                results.status === 'pass' ? "bg-rose-600" : "bg-red-600"
              )}>
                <LinkIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-slate-900 uppercase tracking-tight">Bracket Connection Status</h3>
                <p className="text-[11px] text-slate-500 font-medium">Bolted Connection Analysis</p>
              </div>
            </div>
            <div className="flex items-center justify-between @md:justify-end gap-4 pt-2 @md:pt-0 border-t @md:border-t-0 border-slate-100">
              <div className="text-left @md:text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Max Utilization</p>
                <p className="text-xl font-black text-slate-900 tabular-nums">{((results.maxUtilization ?? 0) * 100).toFixed(1)}%</p>
              </div>
              <Badge variant={results.status === 'pass' ? 'outline' : 'destructive'} className={cn(
                "text-xs font-black uppercase px-3 py-1",
                results.status === 'pass' && "border-emerald-200 bg-emerald-50 text-emerald-700"
              )}>
                {results.status === 'pass' ? "PASS" : "FAIL"}
              </Badge>
            </div>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all", (results.maxUtilization ?? 0) > 1 ? "bg-red-500" : "bg-blue-600")}
              style={{ width: `${Math.min(100, (results.maxUtilization ?? 0) * 100)}%` }}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 @md:grid-cols-3 gap-4">
        <Card className="p-4 border-slate-200 shadow-sm bg-white flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bolt Shear</p>
            <span className={cn("text-[10px] font-black tabular-nums", (results.boltUtilization ?? 0) > 1 ? "text-red-600" : "text-emerald-600")}>
              {((results.boltUtilization ?? 0) * 100).toFixed(0)}%
            </span>
          </div>
          <p className="text-lg font-black text-slate-900 tabular-nums">{(results.boltShearStress ?? 0).toFixed(1)} <span className="text-xs font-bold text-slate-400">MPa</span></p>
        </Card>
        <Card className="p-4 border-slate-200 shadow-sm bg-white flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bearing</p>
            <span className={cn("text-[10px] font-black tabular-nums", (results.bearingUtilization ?? 0) > 1 ? "text-red-600" : "text-emerald-600")}>
              {((results.bearingUtilization ?? 0) * 100).toFixed(0)}%
            </span>
          </div>
          <p className="text-lg font-black text-slate-900 tabular-nums">{(results.bearingStress ?? 0).toFixed(1)} <span className="text-xs font-bold text-slate-400">MPa</span></p>
        </Card>
        <Card className="p-4 border-slate-200 shadow-sm bg-white flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bending</p>
            <span className={cn("text-[10px] font-black tabular-nums", (results.bendingUtilization ?? 0) > 1 ? "text-red-600" : "text-emerald-600")}>
              {((results.bendingUtilization ?? 0) * 100).toFixed(0)}%
            </span>
          </div>
          <p className="text-lg font-black text-slate-900 tabular-nums">{(results.bendingStress ?? 0).toFixed(1)} <span className="text-xs font-bold text-slate-400">MPa</span></p>
        </Card>
      </div>
    </div>
  );
};

export const CastInResultsView = ({
  results,
}: {
  results: any;
  unitSystem: string;
  t: any;
  u: any;
  toDisplay: (v: number, type: string) => number;
}) => {
  if (!results) return null;

  return (
    <div className="@container space-y-4">
      <Card className={cn(
        "shadow-sm bg-white border transition-colors",
        results.status === 'pass' ? "border-slate-200" : "border-red-200"
      )}>
        <CardContent className="p-4 sm:p-5 flex flex-col @md:flex-row @md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={cn(
              "p-2.5 rounded-xl text-white shrink-0",
              results.status === 'pass' ? "bg-amber-600" : "bg-red-600"
            )}>
              <AnchorIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 uppercase tracking-tight">Cast-in Embed Result</h3>
              <p className="text-[11px] text-slate-500 font-medium">ACI 318 — Concrete Capacity Design (CCD)</p>
            </div>
          </div>
          <div className="flex items-center justify-between @md:justify-end gap-4 pt-2 @md:pt-0 border-t @md:border-t-0 border-slate-100">
            <div className="text-left @md:text-right">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Interaction</p>
              <p className={cn("text-xl font-black tabular-nums", (results.utilizationInteraction ?? 0) > 1 ? "text-red-600" : "text-slate-900")}>
                {((results.utilizationInteraction ?? 0) * 100).toFixed(1)}%
              </p>
            </div>
            <Badge variant={results.status === 'pass' ? 'outline' : 'destructive'} className={cn(
              "text-xs font-black uppercase px-3 py-1",
              results.status === 'pass' && "border-emerald-200 bg-emerald-50 text-emerald-700"
            )}>
              {results.status === 'pass' ? "PASS" : "FAIL"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-4 gap-3 sm:gap-4">
        <Card className="p-4 border-slate-200 shadow-sm bg-white">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tension Capacity</p>
          <p className="text-lg font-black text-slate-900 tabular-nums">{((results.tensionCapacity ?? 0) / 1000).toFixed(1)} <span className="text-xs font-bold text-slate-400">kN</span></p>
        </Card>
        <Card className="p-4 border-slate-200 shadow-sm bg-white">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Shear Capacity</p>
          <p className="text-lg font-black text-slate-900 tabular-nums">{((results.shearCapacity ?? 0) / 1000).toFixed(1)} <span className="text-xs font-bold text-slate-400">kN</span></p>
        </Card>
        <Card className="p-4 border-slate-200 shadow-sm bg-white">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tension Util.</p>
          <p className={cn("text-lg font-black tabular-nums", (results.utilizationTension ?? 0) > 1 ? "text-red-600" : "text-slate-900")}>
            {((results.utilizationTension ?? 0) * 100).toFixed(1)}%
          </p>
        </Card>
        <Card className="p-4 border-slate-200 shadow-sm bg-white">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Shear Util.</p>
          <p className={cn("text-lg font-black tabular-nums", (results.utilizationShear ?? 0) > 1 ? "text-red-600" : "text-slate-900")}>
            {((results.utilizationShear ?? 0) * 100).toFixed(1)}%
          </p>
        </Card>
      </div>
    </div>
  );
};

export const PanelResultsView = ({
  results,
}: {
  results: any;
  unitSystem: string;
  t: any;
  u: any;
  toDisplay: (v: number, type: string) => number;
}) => {
  const maxUtilization = results.summary.utilization;

  return (
    <div className="@container space-y-4">
      <Card className={cn(
        "shadow-sm bg-white border transition-colors",
        results.summary.status === 'pass' ? "border-slate-200" : "border-red-200"
      )}>
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col @md:flex-row @md:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className={cn(
                "p-2.5 rounded-xl text-white shrink-0",
                results.summary.status === 'pass' ? "bg-emerald-600" : "bg-red-600"
              )}>
                <SquareIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-slate-900 uppercase tracking-tight">Panel Analysis Result</h3>
                <p className="text-[11px] text-slate-500 font-medium">Roark's Plate Formulas Method</p>
              </div>
            </div>
            <div className="flex items-center justify-between @md:justify-end gap-4 pt-2 @md:pt-0 border-t @md:border-t-0 border-slate-100">
              <div className="text-left @md:text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Governing Utilization</p>
                <p className={cn("text-xl font-black tabular-nums", maxUtilization > 1 ? "text-red-600" : "text-slate-900")}>
                  {(maxUtilization * 100).toFixed(1)}%
                </p>
              </div>
              <Badge variant={results.summary.status === 'pass' ? 'outline' : 'destructive'} className={cn(
                "text-xs font-black uppercase px-3 py-1",
                results.summary.status === 'pass' && "border-emerald-200 bg-emerald-50 text-emerald-700"
              )}>
                {results.summary.status === 'pass' ? "PASS" : "FAIL"}
              </Badge>
            </div>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, maxUtilization * 100)}%` }}
              className={cn(
                "h-full rounded-full transition-all duration-500",
                maxUtilization > 1 ? "bg-red-500" : "bg-emerald-500"
              )}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 @md:grid-cols-3 gap-4">
        <Card className="p-4 border-slate-200 shadow-sm bg-white">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Skin Deflection</p>
          <p className="text-lg font-black text-slate-900 tabular-nums">{(results.skin?.deflection ?? 0).toFixed(2)} <span className="text-xs font-bold text-slate-400">mm</span></p>
        </Card>
        <Card className="p-4 border-slate-200 shadow-sm bg-white">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Skin Stress</p>
          <p className="text-lg font-black text-slate-900 tabular-nums">{(results.skin?.stress ?? 0).toFixed(1)} <span className="text-xs font-bold text-slate-400">MPa</span></p>
        </Card>
        <Card className="p-4 border-slate-200 shadow-sm bg-white">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Panel Weight</p>
          <p className="text-lg font-black text-slate-900 tabular-nums">{((results.summary?.weight ?? 0) / 9.81).toFixed(1)} <span className="text-xs font-bold text-slate-400">kg</span></p>
        </Card>
      </div>
    </div>
  );
};

export const BeamAnalysisChart = ({ 
  results, 
  unitSystem, 
  u, 
  toDisplay,
  isExpanded = false,
}: any) => {
  return (
    <div className="@container w-full">
      <BeamDiagrams 
        points={results.points} 
        unitSystem={unitSystem} 
        u={u} 
        toDisplay={toDisplay} 
        isExpanded={isExpanded}
      />
    </div>
  );
};

export function ChartContainer({ 
  data, 
  dataKey, 
  color, 
  unit, 
  label, 
  invert = false, 
  formatter, 
  unitSystem, 
  u, 
  criticalPoints,
  chartType = 'area'
}: { 
  data: any[]; 
  dataKey: string; 
  color: string; 
  unit: string;
  label: string;
  invert?: boolean;
  formatter?: (v: number) => string;
  unitSystem: 'metric' | 'imperial';
  u: any;
  criticalPoints?: { x: number; y: number; label: string }[];
  chartType?: 'area' | 'line';
}) {
  const commonAxisProps = {
    x: (
      <XAxis 
        dataKey="x" 
        type="number" 
        domain={[0, 'dataMax' as any]} 
        tick={{ fontSize: 10, fill: '#64748B' }}
        axisLine={{ stroke: '#CBD5E1' }}
        tickLine={false}
        label={{ value: `Distance (${u.length})`, position: 'bottom', offset: 0, fontSize: 10, fill: '#64748B' }}
      />
    ),
    y: (
      <YAxis 
        reversed={invert}
        tick={{ fontSize: 10, fill: '#64748B' }}
        axisLine={{ stroke: '#CBD5E1' }}
        tickLine={false}
        tickFormatter={(v) => formatter ? formatter(v) : (Number(v) || 0).toFixed(1)}
        label={{ value: `${label} (${unit})`, angle: -90, position: 'insideLeft', offset: 10, fontSize: 10, fill: '#64748B' }}
      />
    ),
    grid: <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />,
    tooltip: (
      <ChartTooltip 
        contentStyle={{ 
          backgroundColor: 'rgba(255, 255, 255, 0.95)', 
          border: '1px solid #E2E8F0', 
          borderRadius: '12px',
          fontSize: '12px',
          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
          backdropFilter: 'blur(4px)'
        }}
        formatter={(v: number) => [formatter ? formatter(v) : `${(Number(v) || 0).toFixed(3)} ${unit}`, label]}
        labelFormatter={(v) => `Position: ${Number(v).toFixed(unitSystem === 'metric' ? 0 : 2)} ${u.length}`}
      />
    ),
    referenceLines: (
      <>
        {criticalPoints?.map((cp, i) => (
          <ReferenceLine 
            key={i} 
            x={cp.x} 
            stroke={color} 
            strokeDasharray="5 5" 
            opacity={0.6}
          >
            <RechartsLabel 
              value={cp.label} 
              position="top" 
              fill={color} 
              fontSize={10} 
              fontWeight="bold"
              offset={10}
            />
          </ReferenceLine>
        ))}
        {criticalPoints?.map((cp, i) => (
          <ReferenceLine 
            key={`y-${i}`} 
            y={cp.y} 
            stroke={color} 
            strokeDasharray="3 3" 
            opacity={0.4}
          />
        ))}
      </>
    )
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      {chartType === 'area' ? (
        <AreaChart data={data} margin={{ top: 25, right: 30, left: 10, bottom: 25 }}>
          <defs>
            <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          {commonAxisProps.grid}
          {commonAxisProps.x}
          {commonAxisProps.y}
          {commonAxisProps.tooltip}
          <Area 
            type="monotone" 
            dataKey={dataKey} 
            stroke={color} 
            strokeWidth={3}
            fillOpacity={1} 
            fill={`url(#gradient-${dataKey})`} 
            animationDuration={750}
            activeDot={{ r: 6, stroke: '#FFF', strokeWidth: 2, fill: color }}
          />
          {commonAxisProps.referenceLines}
        </AreaChart>
      ) : (
        <LineChart data={data} margin={{ top: 25, right: 30, left: 10, bottom: 25 }}>
          {commonAxisProps.grid}
          {commonAxisProps.x}
          {commonAxisProps.y}
          {commonAxisProps.tooltip}
          <Line 
            type="monotone" 
            dataKey={dataKey} 
            stroke={color} 
            strokeWidth={3}
            dot={false}
            animationDuration={750}
            activeDot={{ r: 6, stroke: '#FFF', strokeWidth: 2, fill: color }}
          />
          {commonAxisProps.referenceLines}
        </LineChart>
      )}
    </ResponsiveContainer>
  );
}

export const UtilizationCards = ({ results }: any) => {
  return (
    <div className="grid grid-cols-1 gap-4">
      <Card className="border-slate-200 overflow-hidden rounded-2xl bg-card shadow-sm">
        <div className="p-6 border-b bg-slate-50/50 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-xl text-blue-600">
                 <ActivityIcon className="w-5 h-5" />
              </div>
              <div>
                 <h4 className="text-sm font-black text-slate-900 uppercase">Analysis Results</h4>
              </div>
           </div>
        </div>
        <CardContent className="p-0">
           <div className="divide-y divide-slate-100">
              <div className="p-6 flex items-center justify-between group hover:bg-slate-50/50 transition-colors">
                 <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Flexural Stress</span>
                 </div>
                 <div className="text-right">
                    <p className="text-xl font-black text-slate-900">{(results.summary.utilizationStress * 100).toFixed(1)}%</p>
                 </div>
              </div>
              <div className="p-6 flex items-center justify-between group hover:bg-slate-50/50 transition-colors">
                 <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Span Deflection</span>
                 </div>
                 <div className="text-right">
                    <p className="text-xl font-black text-slate-900">{(results.summary.utilizationDeflection * 100).toFixed(1)}%</p>
                 </div>
              </div>
           </div>
        </CardContent>
      </Card>
      
      <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 text-center text-xs italic text-slate-500 leading-relaxed font-medium">
          Theoretical analysis based on Euler-Bernoulli beam theory. Lateral torsional buckling is assumed to be restrained by curtain wall infill panels.
      </div>
    </div>
  );
};
