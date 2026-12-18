import * as React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Project, 
  getProjectResults, 
  calculatePanelResults, 
  calculateSealantResults, 
  calculateBracketResults, 
  calculateCastInEmbedResults,
  calculateRectangularProperties,
  calculateHollowRectangularProperties,
  calculateChannelProperties,
  calculateLPlateProperties,
  calculateIBeamProperties,
  calculateTSectionProperties
} from '@/lib/structural-logic';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { MATERIALS, CODES_OF_PRACTICE, SEISMIC_REGIONS } from '../constants';
import { Printer, Download, FileText, ArrowLeft, CheckCircle2, AlertTriangle, Code, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { downloadProjectHTML } from '@/lib/html-export';

export function ReportViewer({ project, onBack }: { project: Project; onBack?: () => void }) {
  const results = React.useMemo(() => {
    switch (project.calculationMode) {
      case 'beam': return getProjectResults(project);
      case 'panel': return calculatePanelResults(project);
      case 'sealant': return calculateSealantResults(project);
      case 'bracket': return calculateBracketResults(project);
      case 'cast-in-embed': return calculateCastInEmbedResults(project);
      default: return null;
    }
  }, [project]);

  const sectionProps = React.useMemo(() => {
    if (project.sectionType === 'solid') return calculateRectangularProperties(project.width, project.height);
    if (project.sectionType === 'channel') return calculateChannelProperties(project.width, project.height, project.thickness, project.thickness2);
    if (project.sectionType === 'l-plate') return calculateLPlateProperties(project.width, project.height, project.thickness, project.thickness2);
    if (project.sectionType === 'i-beam') return calculateIBeamProperties(project.width, project.height, project.thickness, project.thickness2);
    if (project.sectionType === 't-section') return calculateTSectionProperties(project.width, project.height, project.thickness, project.thickness2);
    return calculateHollowRectangularProperties(project.width, project.height, project.thickness, project.thickness2);
  }, [project]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHTML = () => {
    downloadProjectHTML(project);
  };

  const selectedCode = CODES_OF_PRACTICE.find(c => c.country === project.selectedCodeId);

  const status = React.useMemo(() => {
    if (!results) return 'fail';
    if ('summary' in results) return results.summary.status;
    if ('status' in results) return results.status;
    return 'fail';
  }, [results]);

  const activeMaterial = project.isCustomOverride 
    ? { name: project.customMaterialName || 'Custom Material', e: project.customMaterialE ?? 70000, yield: project.customMaterialYield ?? 160 }
    : (MATERIALS[project.material] || { name: 'Aluminum Alloy 6061-T6', e: 70000, yield: 160 });

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4 sm:p-8 bg-white print:p-0 my-6 rounded-2xl border shadow-sm print:border-none print:shadow-none">
      {/* Interactive Toolbar (hidden in print) */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden bg-slate-900 text-white p-4 rounded-xl border border-slate-800 shadow-md">
        <div className="flex items-center gap-3">
          {onBack && (
            <Button onClick={onBack} variant="secondary" size="sm" className="h-8 gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </Button>
          )}
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black uppercase tracking-tight text-white">HTML Project Dossier</h3>
              <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 text-[9px] uppercase tracking-wider">
                Full HTML Version
              </Badge>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Complete standalone documentation for {project.projectTitle}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button onClick={handleDownloadHTML} size="sm" className="gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold h-8 text-xs">
            <Download className="w-3.5 h-3.5" />
            <span>Download Standalone HTML</span>
          </Button>
          <Button onClick={handlePrint} variant="outline" size="sm" className="gap-2 bg-transparent text-slate-200 border-slate-700 hover:bg-slate-800 h-8 text-xs">
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </Button>
        </div>
      </div>

      {/* Report Header */}
      <div className="border-b-4 border-slate-900 pb-6 pt-2">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-widest mb-2">
              Official Facade Engineering Dossier
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-900">
              Structural Analysis Report
            </h1>
            <p className="text-sm text-slate-500 font-bold mt-1 uppercase tracking-wider">
              {project.calculationMode} Member Validation • {project.beamType?.toUpperCase() || 'MULLION'}
            </p>
          </div>
          <div className="flex flex-col items-start sm:items-end">
            <Badge variant={status === 'pass' ? 'outline' : 'destructive'} className={cn(
              "text-sm font-black uppercase px-4 py-1.5 rounded-lg border-2 shadow-sm mb-2",
              status === 'pass' ? "border-emerald-600 bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700 border-red-600"
            )}>
              {status === 'pass' ? (
                <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> PASSED ALL CHECKS</span>
              ) : (
                <span className="flex items-center gap-1.5"><AlertTriangle className="w-4 h-4 text-red-600" /> CHECK FAILED</span>
              )}
            </Badge>
            <p className="text-[11px] font-bold text-slate-400">Date: {project.projectDate} {project.projectTime}</p>
          </div>
        </div>
      </div>

      {/* Project & Design Standards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-5 rounded-xl border border-slate-200">
        <div>
          <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Project Information</h3>
          <div className="space-y-1.5">
            <p className="text-base font-black text-slate-900">{project.projectTitle}</p>
            <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
              <span>Location:</span> <strong className="text-slate-900">{project.projectLocation}</strong>
            </p>
            <p className="text-xs text-slate-500 italic mt-1">{project.projectDescription || 'Structural engineering calculation for facade building envelop.'}</p>
          </div>
        </div>
        <div className="border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-6">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Design Code & Standard</h3>
          <div className="space-y-1.5">
            <p className="text-base font-black text-blue-700">{selectedCode?.country || 'Building Standard'}</p>
            <div className="flex flex-wrap gap-1.5">
              {selectedCode?.codes.map((c, i) => (
                <span key={i} className="text-[10px] bg-white border border-slate-200 px-2 py-0.5 rounded font-mono font-bold text-slate-700">
                  {c}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-2">
              Seismic Zone: <strong>{SEISMIC_REGIONS[project.seismicRegion]?.name || project.seismicRegion.toUpperCase()}</strong> (C_s = {project.seismicCoeff})
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: Executive Summary */}
      <div className="pt-2">
        <h2 className="text-base font-black uppercase tracking-tight text-slate-900 mb-3 flex items-center gap-2">
          <span>1. Executive Calculation Summary</span>
        </h2>
        
        <Table className="border border-slate-200 rounded-lg overflow-hidden">
          <TableHeader>
            <TableRow className="bg-slate-100/70">
              <TableHead className="font-black uppercase text-[10px]">Verification Criteria</TableHead>
              <TableHead className="font-black uppercase text-[10px]">Allowable Limit</TableHead>
              <TableHead className="font-black uppercase text-[10px]">Calculated Demand</TableHead>
              <TableHead className="font-black uppercase text-[10px] text-right">Utilization Ratio</TableHead>
              <TableHead className="font-black uppercase text-[10px] text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {project.calculationMode === 'beam' && (results as any)?.summary && (
              <>
                <TableRow>
                  <TableCell className="font-bold text-xs">Maximum Bending Stress (σ_max)</TableCell>
                  <TableCell className="text-xs">{(results as any).summary.allowableStress?.toFixed(1)} MPa</TableCell>
                  <TableCell className="text-xs font-mono font-bold">{(results as any).summary.maxStress?.toFixed(1)} MPa</TableCell>
                  <TableCell className="text-right font-black font-mono">
                    <span className={cn(
                      (results as any).summary.utilizationStress > 1 ? "text-red-600 font-extrabold" : "text-emerald-700"
                    )}>
                      {(((results as any).summary.utilizationStress || 0) * 100).toFixed(1)}%
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={(results as any).summary.utilizationStress <= 1 ? "outline" : "destructive"} className="text-[9px] font-bold uppercase">
                      {(results as any).summary.utilizationStress <= 1 ? "PASS" : "FAIL"}
                    </Badge>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-bold text-xs">Maximum Span Deflection (δ_max)</TableCell>
                  <TableCell className="text-xs">L / {project.beamType === 'transom' ? 240 : 175} ({(project.length / (project.beamType === 'transom' ? 240 : 175)).toFixed(2)} mm)</TableCell>
                  <TableCell className="text-xs font-mono font-bold">{(results as any).summary.maxDeflection?.toFixed(2)} mm</TableCell>
                  <TableCell className="text-right font-black font-mono">
                    <span className={cn(
                      (results as any).summary.utilizationDeflection > 1 ? "text-red-600 font-extrabold" : "text-emerald-700"
                    )}>
                      {(((results as any).summary.utilizationDeflection || 0) * 100).toFixed(1)}%
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={(results as any).summary.utilizationDeflection <= 1 ? "outline" : "destructive"} className="text-[9px] font-bold uppercase">
                      {(results as any).summary.utilizationDeflection <= 1 ? "PASS" : "FAIL"}
                    </Badge>
                  </TableCell>
                </TableRow>
              </>
            )}
            {project.calculationMode === 'panel' && (results as any)?.skin && (
              <>
                <TableRow>
                  <TableCell className="font-bold text-xs">Panel Skin Stress</TableCell>
                  <TableCell className="text-xs">{(results as any).skin.allowableStress?.toFixed(1)} MPa</TableCell>
                  <TableCell className="text-xs font-mono font-bold">{(results as any).skin.stress?.toFixed(1)} MPa</TableCell>
                  <TableCell className="text-right font-black font-mono">
                    {(((results as any).skin.utilizationStress || 0) * 100).toFixed(1)}%
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={(results as any).skin.utilizationStress <= 1 ? "outline" : "destructive"} className="text-[9px] font-bold uppercase">
                      {(results as any).skin.utilizationStress <= 1 ? "PASS" : "FAIL"}
                    </Badge>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-bold text-xs">Panel Skin Deflection</TableCell>
                  <TableCell className="text-xs">{(results as any).skin.allowableDeflection?.toFixed(2)} mm</TableCell>
                  <TableCell className="text-xs font-mono font-bold">{(results as any).skin.deflection?.toFixed(2)} mm</TableCell>
                  <TableCell className="text-right font-black font-mono">
                    {(((results as any).skin.utilizationDeflection || 0) * 100).toFixed(1)}%
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={(results as any).skin.utilizationDeflection <= 1 ? "outline" : "destructive"} className="text-[9px] font-bold uppercase">
                      {(results as any).skin.utilizationDeflection <= 1 ? "PASS" : "FAIL"}
                    </Badge>
                  </TableCell>
                </TableRow>
              </>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Section 2: Member Geometry & Sectional Properties */}
      <div className="pt-2">
        <h2 className="text-base font-black uppercase tracking-tight text-slate-900 mb-3">
          2. Member Dimensions & Section Properties
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-50 p-4 border rounded-xl">
            <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Dimensions</p>
            <p className="text-xs font-medium">Span: <strong className="font-mono text-slate-900">{project.length} mm</strong></p>
            <p className="text-xs font-medium">Width (B): <strong className="font-mono text-slate-900">{project.width} mm</strong></p>
            <p className="text-xs font-medium">Height (H): <strong className="font-mono text-slate-900">{project.height} mm</strong></p>
            <p className="text-xs font-medium">Thickness (t): <strong className="font-mono text-slate-900">{project.thickness} mm</strong></p>
          </div>
          <div className="bg-slate-50 p-4 border rounded-xl">
            <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Material Specification</p>
            <p className="text-xs font-black uppercase tracking-tight text-slate-900">{activeMaterial.name}</p>
            <p className="text-xs text-slate-600 mt-1">E: <strong className="font-mono">{activeMaterial.e} MPa</strong></p>
            <p className="text-xs text-slate-600">Yield Strength (fy): <strong className="font-mono">{activeMaterial.yield} MPa</strong></p>
            <p className="text-xs text-slate-600">Safety Factor: <strong className="font-mono">{project.safetyFactor}</strong></p>
          </div>
          <div className="bg-slate-50 p-4 border rounded-xl">
            <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Sectional Properties</p>
            <p className="text-xs font-medium">I_x: <strong className="font-mono text-slate-900">{(sectionProps.momentOfInertia / 10000).toFixed(2)} cm⁴</strong></p>
            <p className="text-xs font-medium">S_x: <strong className="font-mono text-slate-900">{(sectionProps.sectionModulus / 1000).toFixed(2)} cm³</strong></p>
            <p className="text-xs font-medium">Area (A): <strong className="font-mono text-slate-900">{(sectionProps.area / 100).toFixed(2)} cm²</strong></p>
            <p className="text-xs font-medium">Weight: <strong className="font-mono text-slate-900">{((sectionProps.area * 0.0027)).toFixed(2)} kg/m</strong></p>
          </div>
        </div>
      </div>

      {/* Section 3: Applied Loading */}
      <div className="pt-2">
        <h2 className="text-base font-black uppercase tracking-tight text-slate-900 mb-3">
          3. Applied Loading Cases
        </h2>
        <Table className="border border-slate-200 rounded-lg overflow-hidden">
          <TableHeader>
            <TableRow className="bg-slate-100/70">
              <TableHead className="font-black text-[10px]">Load Type</TableHead>
              <TableHead className="font-black text-[10px]">Category</TableHead>
              <TableHead className="font-black text-[10px] text-right">Magnitude</TableHead>
              <TableHead className="font-black text-[10px]">Application</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {project.loads.map((load, i) => (
              <TableRow key={load.id || i}>
                <TableCell className="uppercase text-xs font-bold">{load.type}</TableCell>
                <TableCell className="capitalize text-xs font-medium text-slate-600">{load.category}</TableCell>
                <TableCell className="text-right font-mono font-bold text-xs">{load.value} {load.type === 'udl' ? 'N/mm' : 'N'}</TableCell>
                <TableCell className="text-xs text-slate-500">
                  {load.type === 'udl' ? 'Uniform across entire member' : `Point load at ${load.position || (project.length / 2)} mm`}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Section 4: Engineering Calculations & Mathematical Proof */}
      <div className="pt-2">
        <h2 className="text-base font-black uppercase tracking-tight text-slate-900 mb-3">
          4. Governing Equations & Derivation
        </h2>
        <div className="space-y-3">
          <div className="p-3.5 bg-blue-50/50 border border-blue-200 rounded-xl text-xs space-y-1">
            <p className="font-bold text-blue-900">Bending Stress Verification:</p>
            <p className="font-mono text-slate-700">σ_max = M_max / S_x = {(results as any)?.summary?.maxMoment ? ((results as any).summary.maxMoment).toFixed(0) : 0} N·mm / {sectionProps.sectionModulus.toFixed(0)} mm³ = <strong>{(results as any)?.summary?.maxStress?.toFixed(2) || 0} MPa</strong></p>
            <p className="font-mono text-slate-600">σ_allowable = {activeMaterial.yield} MPa / {project.safetyFactor} = <strong>{((results as any)?.summary?.allowableStress || (activeMaterial.yield / project.safetyFactor)).toFixed(2)} MPa</strong></p>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
            <p className="font-bold text-slate-800">Serviceability Deflection Verification:</p>
            <p className="font-mono text-slate-700">δ_actual = <strong>{(results as any)?.summary?.maxDeflection?.toFixed(2) || 0} mm</strong></p>
            <p className="font-mono text-slate-600">δ_allowable = L / {project.beamType === 'transom' ? 240 : 175} = {project.length} / {project.beamType === 'transom' ? 240 : 175} = <strong>{(project.length / (project.beamType === 'transom' ? 240 : 175)).toFixed(2)} mm</strong></p>
          </div>
        </div>
      </div>

      {/* Signature & Verification Block */}
      <div className="mt-12 border-t-2 border-slate-300 pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 text-slate-500 text-xs">
        <div>
          <p className="font-bold text-slate-700">FacadeCalc Structural Suite 2.4</p>
          <p>Location: {project.projectLocation}</p>
          <p className="text-[10px] text-slate-400 mt-1">Generated and timestamped on {new Date().toISOString()}</p>
        </div>
        <div className="w-full sm:w-64 border-t border-slate-400 pt-2 text-center text-xs font-bold text-slate-700">
          Professional Structural Engineer
        </div>
      </div>
    </div>
  );
}
