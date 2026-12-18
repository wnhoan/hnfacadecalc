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
} from './structural-logic';
import { MATERIALS, CODES_OF_PRACTICE, SEISMIC_REGIONS } from '../constants';

function generateSectionSVG(project: Project): string {
  const w = project.width;
  const h = project.height;
  const t = project.thickness;
  const t2 = project.thickness2 || t;
  const type = project.sectionType;

  // Viewbox setup
  const pad = 40;
  const maxDim = Math.max(w, h, 100);
  const scale = 180 / maxDim;
  const sw = w * scale;
  const sh = h * scale;
  const st = Math.max(t * scale, 3);
  const st2 = Math.max(t2 * scale, 3);

  const cx = 130;
  const cy = 130;
  const x0 = cx - sw / 2;
  const y0 = cy - sh / 2;

  let shapeMarkup = '';

  if (type === 'hollow') {
    shapeMarkup = `
      <rect x="${x0}" y="${y0}" width="${sw}" height="${sh}" rx="3" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.5" />
      <rect x="${x0 + st}" y="${y0 + st2}" width="${Math.max(sw - 2 * st, 4)}" height="${Math.max(sh - 2 * st2, 4)}" rx="2" fill="#ffffff" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="3 2" />
    `;
  } else if (type === 'solid') {
    shapeMarkup = `
      <rect x="${x0}" y="${y0}" width="${sw}" height="${sh}" rx="3" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.5" />
    `;
  } else if (type === 'channel') {
    const p = `M ${x0 + sw} ${y0} L ${x0} ${y0} L ${x0} ${y0 + sh} L ${x0 + sw} ${y0 + sh} L ${x0 + sw} ${y0 + sh - st2} L ${x0 + st} ${y0 + sh - st2} L ${x0 + st} ${y0 + st2} L ${x0 + sw} ${y0 + st2} Z`;
    shapeMarkup = `<path d="${p}" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round" />`;
  } else if (type === 'i-beam') {
    const tf = st2;
    const tw = st;
    const p = `M ${x0} ${y0} L ${x0 + sw} ${y0} L ${x0 + sw} ${y0 + tf} L ${cx + tw/2} ${y0 + tf} L ${cx + tw/2} ${y0 + sh - tf} L ${x0 + sw} ${y0 + sh - tf} L ${x0 + sw} ${y0 + sh} L ${x0} ${y0 + sh} L ${x0} ${y0 + sh - tf} L ${cx - tw/2} ${y0 + sh - tf} L ${cx - tw/2} ${y0 + tf} L ${x0} ${y0 + tf} Z`;
    shapeMarkup = `<path d="${p}" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round" />`;
  } else if (type === 'l-plate') {
    const p = `M ${x0} ${y0} L ${x0 + st} ${y0} L ${x0 + st} ${y0 + sh - st2} L ${x0 + sw} ${y0 + sh - st2} L ${x0 + sw} ${y0 + sh} L ${x0} ${y0 + sh} Z`;
    shapeMarkup = `<path d="${p}" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round" />`;
  } else {
    // default t-section
    const tf = st2;
    const tw = st;
    const p = `M ${x0} ${y0} L ${x0 + sw} ${y0} L ${x0 + sw} ${y0 + tf} L ${cx + tw/2} ${y0 + tf} L ${cx + tw/2} ${y0 + sh} L ${cx - tw/2} ${y0 + sh} L ${cx - tw/2} ${y0 + tf} L ${x0} ${y0 + tf} Z`;
    shapeMarkup = `<path d="${p}" fill="#cbd5e1" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round" />`;
  }

  // Dimension indicators
  return `
    <svg viewBox="0 0 260 260" class="section-svg" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#475569" />
        </marker>
      </defs>
      <!-- Centerlines -->
      <line x1="${cx}" y1="20" x2="${cx}" y2="240" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" />
      <line x1="20" y1="${cy}" x2="240" y2="${cy}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" />

      <!-- Section Body -->
      ${shapeMarkup}

      <!-- Width Dimension (Top) -->
      <line x1="${x0}" y1="${y0 - 15}" x2="${x0 + sw}" y2="${y0 - 15}" stroke="#475569" stroke-width="1.5" marker-start="url(#arrow)" marker-end="url(#arrow)" />
      <text x="${cx}" y="${y0 - 20}" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">${w} mm</text>

      <!-- Height Dimension (Right) -->
      <line x1="${x0 + sw + 15}" y1="${y0}" x2="${x0 + sw + 15}" y2="${y0 + sh}" stroke="#475569" stroke-width="1.5" marker-start="url(#arrow)" marker-end="url(#arrow)" />
      <text x="${x0 + sw + 20}" y="${cy + 4}" text-anchor="start" font-size="11" font-weight="700" fill="#334155">${h} mm</text>

      <!-- Thickness tag -->
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="10" font-weight="bold" fill="#2563eb">t = ${t} mm</text>
    </svg>
  `;
}

function generateGraphSVG(points: { x: number; y: number }[], labelY: string, unitY: string, color: string, height: number = 160): string {
  if (!points || points.length === 0) {
    return `<div class="empty-chart">No diagram data available</div>`;
  }

  const width = 640;
  const padLeft = 65;
  const padRight = 30;
  const padTop = 25;
  const padBottom = 35;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minX = points[0].x;
  const maxX = points[points.length - 1].x || 1;
  const yVals = points.map(p => p.y);
  let minY = Math.min(...yVals);
  let maxY = Math.max(...yVals);

  // Buffer zero
  if (minY > 0) minY = 0;
  if (maxY < 0) maxY = 0;
  if (Math.abs(maxY - minY) < 0.0001) {
    maxY += 1;
    minY -= 1;
  }

  const scaleX = (x: number) => padLeft + ((x - minX) / (maxX - minX)) * plotW;
  const scaleY = (y: number) => padTop + plotH - ((y - minY) / (maxY - minY)) * plotH;

  const zeroY = scaleY(0);

  // Generate path
  let pathD = `M ${scaleX(points[0].x)} ${scaleY(points[0].y)}`;
  for (let i = 1; i < points.length; i++) {
    pathD += ` L ${scaleX(points[i].x).toFixed(1)} ${scaleY(points[i].y).toFixed(1)}`;
  }

  // Polygon for gradient
  const polyPoints = [
    `${scaleX(points[0].x)},${zeroY}`,
    ...points.map(p => `${scaleX(p.x).toFixed(1)},${scaleY(p.y).toFixed(1)}`),
    `${scaleX(points[points.length - 1].x)},${zeroY}`
  ].join(' ');

  // Peak point
  let peakIdx = 0;
  let maxAbs = 0;
  points.forEach((p, idx) => {
    if (Math.abs(p.y) > maxAbs) {
      maxAbs = Math.abs(p.y);
      peakIdx = idx;
    }
  });
  const peak = points[peakIdx];

  const yTicks = [minY, (minY + maxY) / 2, maxY];

  return `
    <svg viewBox="0 0 ${width} ${height}" class="chart-svg" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad-${color.replace('#','')}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.3" />
          <stop offset="100%" stop-color="${color}" stop-opacity="0.03" />
        </linearGradient>
      </defs>

      <!-- Grid lines -->
      <line x1="${padLeft}" y1="${padTop}" x2="${padLeft + plotW}" y2="${padTop}" stroke="#e2e8f0" stroke-dasharray="3 3" />
      <line x1="${padLeft}" y1="${zeroY}" x2="${padLeft + plotW}" y2="${zeroY}" stroke="#94a3b8" stroke-width="1.5" />
      <line x1="${padLeft}" y1="${padTop + plotH}" x2="${padLeft + plotW}" y2="${padTop + plotH}" stroke="#e2e8f0" stroke-dasharray="3 3" />

      <!-- Area fill -->
      <polygon points="${polyPoints}" fill="url(#grad-${color.replace('#','')})" />

      <!-- Curve Line -->
      <path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" />

      <!-- Peak marker -->
      <circle cx="${scaleX(peak.x)}" cy="${scaleY(peak.y)}" r="4.5" fill="${color}" stroke="#ffffff" stroke-width="2" />
      <text x="${scaleX(peak.x)}" y="${scaleY(peak.y) < zeroY ? scaleY(peak.y) - 8 : scaleY(peak.y) + 16}" text-anchor="middle" font-size="10" font-weight="800" fill="${color}">
        ${peak.y.toFixed(2)} ${unitY}
      </text>

      <!-- Y Axis labels -->
      ${yTicks.map(t => `
        <text x="${padLeft - 8}" y="${scaleY(t) + 3}" text-anchor="end" font-size="9" fill="#64748b" font-family="monospace">
          ${t.toFixed(1)}
        </text>
      `).join('')}

      <!-- X Axis labels -->
      <text x="${padLeft}" y="${height - 10}" text-anchor="start" font-size="9" font-weight="700" fill="#64748b">0 mm</text>
      <text x="${padLeft + plotW / 2}" y="${height - 10}" text-anchor="middle" font-size="9" fill="#64748b">${(maxX / 2).toFixed(0)} mm</text>
      <text x="${padLeft + plotW}" y="${height - 10}" text-anchor="end" font-size="9" font-weight="700" fill="#64748b">${maxX.toFixed(0)} mm</text>

      <!-- Axis Title -->
      <text x="${padLeft}" y="${padTop - 8}" font-size="10" font-weight="800" fill="#1e293b" text-transform="uppercase">
        ${labelY} (${unitY})
      </text>
    </svg>
  `;
}

export function generateProjectHTML(project: Project, options?: { allProjects?: Project[] }): string {
  const codeInfo = CODES_OF_PRACTICE.find(c => c.country === project.selectedCodeId) || { country: 'Saudi Arabia', codes: ['SBC 301', 'SBC 304', 'SBC 306'], region: 'Middle East' };
  const mat = MATERIALS[project.material] || { name: 'Aluminum Alloy 6061-T6', e: 70000, yield: 160, density: 2700, poisson: 0.33 };
  const seismicInfo = SEISMIC_REGIONS[project.seismicRegion] || SEISMIC_REGIONS.singapore;

  // Section Properties
  let sectionProps;
  if (project.sectionType === 'solid') sectionProps = calculateRectangularProperties(project.width, project.height);
  else if (project.sectionType === 'channel') sectionProps = calculateChannelProperties(project.width, project.height, project.thickness, project.thickness2);
  else if (project.sectionType === 'l-plate') sectionProps = calculateLPlateProperties(project.width, project.height, project.thickness, project.thickness2);
  else if (project.sectionType === 'i-beam') sectionProps = calculateIBeamProperties(project.width, project.height, project.thickness, project.thickness2);
  else if (project.sectionType === 't-section') sectionProps = calculateTSectionProperties(project.width, project.height, project.thickness, project.thickness2);
  else sectionProps = calculateHollowRectangularProperties(project.width, project.height, project.thickness, project.thickness2);

  // Analysis calculations
  let beamResults: any = null;
  let panelResults: any = null;
  let sealantResults: any = null;
  let bracketResults: any = null;
  let castInResults: any = null;

  try {
    beamResults = getProjectResults(project);
  } catch (e) { console.error(e); }

  try {
    if (project.calculationMode === 'panel') panelResults = calculatePanelResults(project);
    if (project.calculationMode === 'sealant') sealantResults = calculateSealantResults(project);
    if (project.calculationMode === 'bracket') bracketResults = calculateBracketResults(project);
    if (project.calculationMode === 'cast-in-embed') castInResults = calculateCastInEmbedResults(project);
  } catch (e) { console.error(e); }

  const status = beamResults?.summary?.status === 'pass' ? 'PASS' : 'FAIL';
  const statusColor = status === 'PASS' ? '#16a34a' : '#dc2626';

  const sectionSVG = generateSectionSVG(project);

  // Prepare diagram SVG data
  const sfdPoints = beamResults?.points?.map((p: any) => ({ x: p.x, y: p.shear / 1000 })) || [];
  const bmdPoints = beamResults?.points?.map((p: any) => ({ x: p.x, y: p.moment / 1000000 })) || [];
  const defPoints = beamResults?.points?.map((p: any) => ({ x: p.x, y: p.deflection })) || [];

  const sfdSVG = generateGraphSVG(sfdPoints, 'Shear Force V', 'kN', '#0284c7');
  const bmdSVG = generateGraphSVG(bmdPoints, 'Bending Moment M', 'kNm', '#7c3aed');
  const defSVG = generateGraphSVG(defPoints, 'Deflection δ', 'mm', '#ea580c');

  const now = new Date();
  const dateFormatted = `${project.projectDate || now.toISOString().split('T')[0]} ${project.projectTime || '00:00'}`;

  // Serialize complete project for embedded import/export
  const rawProjectJson = JSON.stringify(project).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${project.projectTitle} - Structural Analysis Report</title>
  <style>
    :root {
      --primary: #0f172a;
      --accent: #2563eb;
      --success: #16a34a;
      --danger: #dc2626;
      --bg: #f8fafc;
      --card: #ffffff;
      --border: #e2e8f0;
      --text: #1e293b;
      --muted: #64748b;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      padding: 24px;
      font-size: 13px;
    }
    .container {
      max-width: 960px;
      margin: 0 auto;
      background: var(--card);
      border-radius: 16px;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.06), 0 8px 10px -6px rgba(0,0,0,0.04);
      border: 1px solid var(--border);
      overflow: hidden;
    }
    /* Action Bar (Top) */
    .action-bar {
      background: #0f172a;
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: #fff;
    }
    .action-bar h2 {
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.5px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .btn-group {
      display: flex;
      gap: 8px;
    }
    .btn {
      background: #1e293b;
      color: #fff;
      border: 1px solid #334155;
      padding: 6px 14px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
    }
    .btn:hover {
      background: #334155;
    }
    .btn-primary {
      background: #2563eb;
      border-color: #3b82f6;
    }
    .btn-primary:hover {
      background: #1d4ed8;
    }

    /* Content Area */
    .content {
      padding: 36px 40px;
    }

    /* Header Banner */
    .report-header {
      border-bottom: 3px solid #0f172a;
      padding-bottom: 20px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .report-header h1 {
      font-size: 26px;
      font-weight: 900;
      letter-spacing: -0.5px;
      text-transform: uppercase;
      color: #0f172a;
    }
    .report-header .subtitle {
      font-size: 13px;
      color: var(--muted);
      font-weight: 600;
      margin-top: 4px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .status-badge {
      display: inline-block;
      padding: 6px 16px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 900;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: #fff;
      background: ${statusColor};
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
    }

    /* Metadata Grid */
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      background: #f1f5f9;
      border-radius: 12px;
      padding: 16px 20px;
      margin-bottom: 28px;
      border: 1px solid #e2e8f0;
    }
    .meta-item .meta-label {
      font-size: 10px;
      font-weight: 700;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 2px;
    }
    .meta-item .meta-value {
      font-size: 13px;
      font-weight: 800;
      color: #0f172a;
    }

    /* Section Styling */
    .section-title {
      font-size: 15px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #0f172a;
      border-bottom: 1px solid var(--border);
      padding-bottom: 8px;
      margin-top: 32px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    /* Cards & Tables */
    .card-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 16px;
    }
    .info-card {
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px 16px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.02);
    }
    .info-card .card-label {
      font-size: 10px;
      font-weight: 700;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 6px;
    }
    .info-card .card-value {
      font-size: 18px;
      font-weight: 800;
      color: #0f172a;
    }
    .info-card .card-sub {
      font-size: 11px;
      color: var(--muted);
      margin-top: 2px;
    }

    /* Utilization Progress Bar */
    .util-bar-wrap {
      background: #e2e8f0;
      height: 8px;
      border-radius: 4px;
      margin-top: 8px;
      overflow: hidden;
    }
    .util-bar-fill {
      height: 100%;
      border-radius: 4px;
      background: #2563eb;
      transition: width 0.3s;
    }
    .util-bar-fill.over {
      background: #dc2626;
    }

    /* Tables */
    table.data-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 16px;
      font-size: 12px;
    }
    table.data-table th {
      background: #f8fafc;
      color: #475569;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 10px;
      letter-spacing: 0.5px;
      padding: 8px 12px;
      text-align: left;
      border: 1px solid var(--border);
    }
    table.data-table td {
      padding: 8px 12px;
      border: 1px solid var(--border);
      color: #1e293b;
    }
    table.data-table tr:nth-child(even) {
      background: #fafafa;
    }
    table.data-table td.num {
      text-align: right;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-weight: 600;
    }

    /* Diagram Panels */
    .diagram-panel {
      display: grid;
      grid-template-columns: 280px 1fr;
      gap: 20px;
      align-items: center;
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 20px;
    }
    .section-svg {
      width: 100%;
      height: auto;
      max-height: 220px;
      display: block;
      margin: 0 auto;
    }
    .chart-container {
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px;
      margin-bottom: 16px;
    }
    .chart-svg {
      width: 100%;
      height: auto;
      display: block;
    }

    /* Formula Box */
    .formula-box {
      background: #f8fafc;
      border-left: 4px solid #2563eb;
      padding: 12px 16px;
      border-radius: 0 8px 8px 0;
      margin-bottom: 14px;
      font-size: 12px;
    }
    .formula-box code {
      font-family: ui-monospace, SFMono-Regular, monospace;
      color: #0369a1;
      font-weight: 700;
      background: #e0f2fe;
      padding: 2px 6px;
      border-radius: 4px;
    }

    /* Sign-off footer */
    .sign-off {
      margin-top: 48px;
      padding-top: 24px;
      border-top: 2px dashed #cbd5e1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      font-size: 11px;
      color: var(--muted);
    }
    .sign-box {
      border-top: 1px solid #94a3b8;
      padding-top: 8px;
      margin-top: 40px;
      text-align: center;
      font-weight: 700;
      color: #334155;
    }

    /* Print styles */
    @media print {
      body {
        background: #fff;
        padding: 0;
      }
      .container {
        box-shadow: none;
        border: none;
        border-radius: 0;
      }
      .action-bar {
        display: none !important;
      }
      .content {
        padding: 0;
      }
      .page-break {
        page-break-before: always;
      }
    }
  </style>
</head>
<body>

  <div class="container">
    <!-- Top Action Bar -->
    <div class="action-bar">
      <h2>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
        FacadeCalc Standalone Project Dossier
      </h2>
      <div class="btn-group">
        <button class="btn" onclick="window.print()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          Print / PDF
        </button>
        <button class="btn btn-primary" onclick="downloadSelf()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Save Standalone HTML
        </button>
        <button class="btn" onclick="exportEmbeddedJSON()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          Export JSON
        </button>
      </div>
    </div>

    <!-- Main Report Body -->
    <div class="content">
      <!-- Report Header -->
      <div class="report-header">
        <div>
          <h1>Structural Calculation Report</h1>
          <div class="subtitle">${project.projectTitle} • ${project.calculationMode.toUpperCase()} MEMBER VERIFICATION</div>
        </div>
        <div>
          <span class="status-badge">${status}</span>
        </div>
      </div>

      <!-- Project Metadata -->
      <div class="meta-grid">
        <div class="meta-item">
          <div class="meta-label">Project Title</div>
          <div class="meta-value">${project.projectTitle}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Project Location</div>
          <div class="meta-value">${project.projectLocation}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Design Standard</div>
          <div class="meta-value">${codeInfo.country} (${codeInfo.codes[0]})</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Calculation Date</div>
          <div class="meta-value">${dateFormatted}</div>
        </div>
      </div>

      <!-- Section 1: Executive Performance Summary -->
      <div class="section-title">
        <span>1. Structural Performance Summary</span>
        <span style="font-size: 11px; color: var(--muted); text-transform: none;">Safety Factor: <strong>${project.safetyFactor}</strong></span>
      </div>

      <div class="card-grid">
        <div class="info-card">
          <div class="card-label">Maximum Bending Stress</div>
          <div class="card-value">${beamResults?.summary?.maxStress ? beamResults.summary.maxStress.toFixed(1) : 0} <span style="font-size:12px">MPa</span></div>
          <div class="card-sub">Allowable: ${beamResults?.summary?.allowableStress ? beamResults.summary.allowableStress.toFixed(1) : (mat.yield / project.safetyFactor).toFixed(1)} MPa</div>
          <div class="util-bar-wrap">
            <div class="util-bar-fill ${beamResults?.summary?.utilizationStress > 1 ? 'over' : ''}" style="width: ${Math.min((beamResults?.summary?.utilizationStress || 0) * 100, 100)}%"></div>
          </div>
          <div style="font-size:10px; font-weight:700; margin-top:4px; text-align:right;">
            Utilization: ${((beamResults?.summary?.utilizationStress || 0) * 100).toFixed(1)}%
          </div>
        </div>

        <div class="info-card">
          <div class="card-label">Maximum Deflection (δ)</div>
          <div class="card-value">${beamResults?.summary?.maxDeflection ? beamResults.summary.maxDeflection.toFixed(2) : 0} <span style="font-size:12px">mm</span></div>
          <div class="card-sub">Limit: L / ${project.beamType === 'transom' ? 240 : 175} (${(project.length / (project.beamType === 'transom' ? 240 : 175)).toFixed(2)} mm)</div>
          <div class="util-bar-wrap">
            <div class="util-bar-fill ${beamResults?.summary?.utilizationDeflection > 1 ? 'over' : ''}" style="width: ${Math.min((beamResults?.summary?.utilizationDeflection || 0) * 100, 100)}%"></div>
          </div>
          <div style="font-size:10px; font-weight:700; margin-top:4px; text-align:right;">
            Utilization: ${((beamResults?.summary?.utilizationDeflection || 0) * 100).toFixed(1)}%
          </div>
        </div>

        <div class="info-card">
          <div class="card-label">Peak Internal Forces</div>
          <div class="card-value">${beamResults?.summary?.maxMoment ? (beamResults.summary.maxMoment / 1000000).toFixed(2) : 0} <span style="font-size:12px">kNm</span></div>
          <div class="card-sub">Shear Force V_max: ${beamResults?.summary?.maxShear ? (beamResults.summary.maxShear / 1000).toFixed(2) : 0} kN</div>
          <div style="margin-top:14px; font-size:11px; font-weight:700; color:#0f172a;">
            Support: ${project.supportCondition.replace('_', ' ').toUpperCase()}
          </div>
        </div>
      </div>

      <!-- Section 2: Member Geometry & Section Properties -->
      <div class="section-title">
        <span>2. Member Geometry & Section Properties</span>
        <span style="font-size: 11px; color: var(--muted); text-transform: none;">Material: <strong>${project.isCustomOverride ? (project.customMaterialName || 'Custom') : mat.name}</strong></span>
      </div>

      <div class="diagram-panel">
        <div>
          ${sectionSVG}
        </div>
        <div>
          <table class="data-table">
            <thead>
              <tr>
                <th>Property Parameter</th>
                <th>Symbol</th>
                <th style="text-align:right">Value</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Clear Member Span</td>
                <td><code>L</code></td>
                <td class="num">${project.length}</td>
                <td>mm</td>
              </tr>
              <tr>
                <td>Profile Width</td>
                <td><code>B</code></td>
                <td class="num">${project.width}</td>
                <td>mm</td>
              </tr>
              <tr>
                <td>Profile Height</td>
                <td><code>H</code></td>
                <td class="num">${project.height}</td>
                <td>mm</td>
              </tr>
              <tr>
                <td>Wall Thickness</td>
                <td><code>t</code></td>
                <td class="num">${project.thickness}</td>
                <td>mm</td>
              </tr>
              <tr>
                <td>Moment of Inertia (Major X)</td>
                <td><code>I_x</code></td>
                <td class="num">${(sectionProps.momentOfInertia / 10000).toFixed(2)}</td>
                <td>cm⁴</td>
              </tr>
              <tr>
                <td>Section Modulus (Major X)</td>
                <td><code>S_x / Z_x</code></td>
                <td class="num">${(sectionProps.sectionModulus / 1000).toFixed(2)}</td>
                <td>cm³</td>
              </tr>
              <tr>
                <td>Cross-Sectional Area</td>
                <td><code>A</code></td>
                <td class="num">${(sectionProps.area / 100).toFixed(2)}</td>
                <td>cm²</td>
              </tr>
              <tr>
                <td>Modulus of Elasticity</td>
                <td><code>E</code></td>
                <td class="num">${project.isCustomOverride ? project.customMaterialE : mat.e}</td>
                <td>MPa</td>
              </tr>
              <tr>
                <td>Yield Strength</td>
                <td><code>f_y</code></td>
                <td class="num">${project.isCustomOverride ? project.customMaterialYield : mat.yield}</td>
                <td>MPa</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Section 3: Applied Loading & Load Combinations -->
      <div class="section-title">
        <span>3. Applied Loading & Combinations</span>
        <span style="font-size: 11px; color: var(--muted); text-transform: none;">Location Wind & Seismic: <strong>${seismicInfo.name} (Cs = ${seismicInfo.coeff})</strong></span>
      </div>

      <table class="data-table">
        <thead>
          <tr>
            <th>Load ID</th>
            <th>Type</th>
            <th>Action Category</th>
            <th style="text-align:right">Characteristic Value</th>
            <th style="text-align:right">Factored Design Value</th>
            <th>Application Span</th>
          </tr>
        </thead>
        <tbody>
          ${project.loads.map((l, i) => `
            <tr>
              <td>#${i + 1} (${l.id})</td>
              <td style="text-transform:uppercase; font-weight:700">${l.type}</td>
              <td style="text-transform:capitalize">${l.category} Load</td>
              <td class="num">${l.value} ${l.type === 'udl' ? 'N/mm' : 'N'}</td>
              <td class="num">${((l.value || 0) * 1.5).toFixed(2)} ${l.type === 'udl' ? 'N/mm' : 'N'}</td>
              <td>${l.type === 'udl' ? 'Full Member Span (0 to ' + project.length + ' mm)' : 'Point Load at ' + (l.position || (project.length / 2)) + ' mm'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <!-- Section 4: Structural Analysis Diagrams -->
      <div class="section-title page-break">
        <span>4. Structural Analysis Diagrams</span>
        <span style="font-size: 11px; color: var(--muted); text-transform: none;">Finite Difference Formulation (200 Node Solution)</span>
      </div>

      <div class="chart-container">
        ${sfdSVG}
      </div>

      <div class="chart-container">
        ${bmdSVG}
      </div>

      <div class="chart-container">
        ${defSVG}
      </div>

      <!-- Section 5: Governing Engineering Calculations -->
      <div class="section-title">
        <span>5. Step-by-Step Code Validation Checks</span>
      </div>

      <div class="formula-box">
        <strong>Check 1: Bending Stress Capacity</strong><br>
        <code>σ_max = M_max / S_x ≤ σ_allowable = f_y / γ_m</code><br>
        σ_max = ${(beamResults?.summary?.maxMoment ? beamResults.summary.maxMoment : 0).toFixed(0)} N·mm / ${(sectionProps.sectionModulus).toFixed(0)} mm³ = <strong>${beamResults?.summary?.maxStress ? beamResults.summary.maxStress.toFixed(2) : 0} MPa</strong><br>
        σ_allowable = ${project.isCustomOverride ? project.customMaterialYield : mat.yield} MPa / ${project.safetyFactor} = <strong>${beamResults?.summary?.allowableStress ? beamResults.summary.allowableStress.toFixed(2) : (mat.yield / project.safetyFactor).toFixed(2)} MPa</strong><br>
        <em>Result: ${((beamResults?.summary?.utilizationStress || 0) * 100).toFixed(1)}% Capacity Utilization → <strong>${(beamResults?.summary?.utilizationStress || 0) <= 1 ? 'PASS' : 'FAIL'}</strong></em>
      </div>

      <div class="formula-box">
        <strong>Check 2: Serviceability Deflection Limit</strong><br>
        <code>δ_max ≤ δ_limit = L / ${project.beamType === 'transom' ? 240 : 175}</code><br>
        δ_max = <strong>${beamResults?.summary?.maxDeflection ? beamResults.summary.maxDeflection.toFixed(2) : 0} mm</strong><br>
        δ_limit = ${project.length} mm / ${project.beamType === 'transom' ? 240 : 175} = <strong>${(project.length / (project.beamType === 'transom' ? 240 : 175)).toFixed(2)} mm</strong><br>
        <em>Result: ${((beamResults?.summary?.utilizationDeflection || 0) * 100).toFixed(1)}% Limit Utilization → <strong>${(beamResults?.summary?.utilizationDeflection || 0) <= 1 ? 'PASS' : 'FAIL'}</strong></em>
      </div>

      ${panelResults ? `
        <div class="formula-box">
          <strong>Check 3: Facade Panel Plate Checks</strong><br>
          Skin Plate Stress: <strong>${panelResults.skin?.stress?.toFixed(1) || 0} MPa</strong> (Allowable: ${panelResults.skin?.allowableStress?.toFixed(1) || 0} MPa)<br>
          Skin Plate Deflection: <strong>${panelResults.skin?.deflection?.toFixed(2) || 0} mm</strong> (Allowable: ${panelResults.skin?.allowableDeflection?.toFixed(2) || 0} mm)<br>
          <em>Status: <strong>${panelResults.status?.toUpperCase() || 'PASS'}</strong></em>
        </div>
      ` : ''}

      ${sealantResults ? `
        <div class="formula-box">
          <strong>Check 4: Structural Silicone Sealant Joint</strong><br>
          Required Bite Depth: <strong>${sealantResults.biteDepth?.toFixed(1) || 0} mm</strong> | Actual: <strong>${project.thickness || 6} mm</strong><br>
          Joint Stress: <strong>${sealantResults.sealantStress?.toFixed(3) || 0} MPa</strong> (Design Strength: 0.140 MPa)<br>
          <em>Status: <strong>${sealantResults.status?.toUpperCase() || 'PASS'}</strong></em>
        </div>
      ` : ''}

      ${bracketResults ? `
        <div class="formula-box">
          <strong>Check 5: Fixing Bracket & Anchors</strong><br>
          Bolt Shear Load: <strong>${bracketResults.boltShearForce?.toFixed(1) || 0} kN</strong> | Capacity: <strong>${bracketResults.boltShearCapacity?.toFixed(1) || 0} kN</strong><br>
          Combined Interaction (V/Vn)^5/3 + (N/Nn)^5/3: <strong>${bracketResults.interactionRatio?.toFixed(2) || 0}</strong> (Limit ≤ 1.0)<br>
          <em>Status: <strong>${bracketResults.status?.toUpperCase() || 'PASS'}</strong></em>
        </div>
      ` : ''}

      <!-- Engineer Sign-off & Verification -->
      <div class="sign-off">
        <div>
          <p><strong>CALCULATION DOSSIER COMPLIANCE</strong></p>
          <p>This structural calculation report was synthesized according to ${codeInfo.country} design codes for facade envelope members. Analysis conducted under elastic limit state criteria.</p>
          <p style="margin-top: 8px;">Software Engine: FacadeCalc Pro v2.4 (Finite Difference Engine)</p>
          <p>Location: ${project.projectLocation}</p>
        </div>
        <div>
          <div class="sign-box">
            Lead Structural / Facade Engineer Verification
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    const PROJECT_DATA = ${rawProjectJson};

    function downloadSelf() {
      const blob = new Blob([document.documentElement.outerHTML], { type: 'text/html;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = "${project.projectTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}_Report_${now.toISOString().split('T')[0]}.html";
      a.click();
    }

    function exportEmbeddedJSON() {
      const blob = new Blob([JSON.stringify(PROJECT_DATA, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = "${project.projectTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}_${now.toISOString().split('T')[0]}.json";
      a.click();
    }
  </script>
</body>
</html>`;
}

export function downloadProjectHTML(project: Project, allProjects?: Project[]): void {
  const htmlContent = generateProjectHTML(project, { allProjects });
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
  const link = document.createElement('a');
  const cleanTitle = (project.projectTitle || 'FacadeCalc_Project').replace(/[^a-zA-Z0-9_-]/g, '_');
  const dateStr = new Date().toISOString().split('T')[0];
  link.href = URL.createObjectURL(blob);
  link.download = `${cleanTitle}_${dateStr}.html`;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function openProjectHTMLInNewTab(project: Project): void {
  const htmlContent = generateProjectHTML(project);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
}
