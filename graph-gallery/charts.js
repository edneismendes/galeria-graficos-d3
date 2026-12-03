import { t, esc } from '/blog/blog.js';

// ---------- data: real Sinan counts for São Paulo state (same file the Health Map uses) ----------
export const PAL = ['#40d1f5', '#7c9cff', '#ff6b5b', '#ffd166', '#7ee0a5', '#c792ea'];
export const DIS = ['dengue', 'chikungunya', 'zika', 'leptospirosis'];
export const DNAME = { dengue: 'Dengue', chikungunya: 'Chikungunya', zika: 'Zika', leptospirosis: 'Leptospirosis' };
export const MUTED = '#9aa3b8', GRID = 'rgba(255,255,255,.1)';
export const W = 520, H = 300, M = { l: 48, r: 14, t: 16, b: 38 };
export const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(Math.round(n * 10) / 10);
export const sum = a => a.reduce((x, y) => x + y, 0);
export const short = (s, n = 11) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

export let rows = [], weekly = {}, weeks = [];
export function prep(D) {
  rows = D.map(m => {
    const tot = {}; DIS.forEach(d => { tot[d] = sum(m.series[d] || []); });
    const c4 = sum((m.series.dengue || []).slice(8, 12));
    return { name: m.name, pop: m.pop || 0, tot, c4, inc: m.pop ? tot.dengue / m.pop * 1e5 : 0, series: m.series };
  });
  weeks = Array.from({ length: 52 }, (_, i) => i + 1);
  DIS.forEach(d => { weekly[d] = weeks.map((_, i) => sum(D.map(m => (m.series[d] || [])[i] || 0))); });
}

// ---------- tiny SVG toolkit ----------
export const wrap = (inner, vb = `0 0 ${W} ${H}`) => `<svg viewBox="${vb}" role="img" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">${inner}</svg>`;
export const txt = (x, y, s, o = {}) => `<text x="${x}" y="${y}" fill="${o.fill || MUTED}" font-size="${o.size || 10}" text-anchor="${o.anchor || 'middle'}"${o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ''}>${esc(s)}</text>`;
export function niceMax(v) { const p = 10 ** Math.floor(Math.log10(v || 1)), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
export function yAxis(max, ticks = 4) {
  let g = '';
  for (let i = 0; i <= ticks; i++) { const v = max * i / ticks, y = H - M.b - (H - M.t - M.b) * i / ticks;
    g += `<line x1="${M.l}" x2="${W - M.r}" y1="${y}" y2="${y}" stroke="${GRID}" />` + txt(M.l - 6, y + 3, fmt(v), { anchor: 'end' }); }
  return g;
}
export const px = (i, n) => M.l + (W - M.l - M.r) * (n <= 1 ? 0.5 : i / (n - 1));
export const py = (v, max) => H - M.b - (H - M.t - M.b) * v / max;

export function bar(items, { horizontal = false } = {}) {
  const max = niceMax(Math.max(...items.map(i => i.v))), n = items.length;
  if (horizontal) {
    const L = 92, bh = (H - M.t - M.b) / n;
    return wrap(items.map((it, i) => { const w = (W - L - M.r) * it.v / max, y = M.t + i * bh;
      return `<rect x="${L}" y="${y + 3}" width="${w}" height="${bh - 6}" rx="4" fill="${PAL[0]}" />` + txt(L - 6, y + bh / 2 + 3, short(it.k, 14), { anchor: 'end' }) + txt(L + w + 5, y + bh / 2 + 3, fmt(it.v), { anchor: 'start', fill: '#d9e1f5' }); }).join(''));
  }
  const bw = (W - M.l - M.r) / n;
  return wrap(yAxis(max) + items.map((it, i) => { const h = (H - M.t - M.b) * it.v / max, x = M.l + i * bw;
    return `<rect x="${x + 5}" y="${H - M.b - h}" width="${bw - 10}" height="${h}" rx="4" fill="${PAL[0]}" />` + txt(x + bw / 2, H - M.b + 12, short(it.k, 10), { rot: -30, anchor: 'end' }); }).join(''));
}
export function stackedBar(cats, series) {
  const totals = cats.map((_, i) => sum(series.map(s => s.v[i]))), max = niceMax(Math.max(...totals)), bw = (W - M.l - M.r) / cats.length;
  let g = yAxis(max);
  cats.forEach((c, i) => { let acc = 0; series.forEach((s, k) => { const h = (H - M.t - M.b) * s.v[i] / max;
    g += `<rect x="${M.l + i * bw + 14}" y="${H - M.b - acc - h}" width="${bw - 28}" height="${h}" fill="${PAL[k]}" />`; acc += h; });
    g += txt(M.l + i * bw + bw / 2, H - M.b + 14, c); });
  return wrap(g + legend(series.map(s => s.k)));
}
export function legend(names) { return names.map((n, i) => `<rect x="${M.l + i * 105}" y="${H - 12}" width="9" height="9" rx="2" fill="${PAL[i]}" />${txt(M.l + i * 105 + 13, H - 4, n, { anchor: 'start' })}`).join(''); }
export function line(series, { area = false, stacked = false } = {}) {
  const n = weeks.length;
  let layers = series.map(s => s.v), base = Array(n).fill(0);
  const tot = stacked ? weeks.map((_, i) => sum(series.map(s => s.v[i]))) : null;
  const max = niceMax(Math.max(...(stacked ? tot : series.flatMap(s => s.v))));
  let g = yAxis(max) + [1, 13, 26, 39, 52].map(w => txt(px(w - 1, n), H - M.b + 14, 'W' + w)).join('');
  series.forEach((s, k) => {
    const top = s.v.map((v, i) => (stacked ? base[i] + v : v)), pts = top.map((v, i) => `${px(i, n)},${py(v, max)}`);
    if (area) { const bot = (stacked ? base : Array(n).fill(0)).map((v, i) => `${px(i, n)},${py(v, max)}`).reverse();
      g += `<polygon points="${pts.join(' ')} ${bot.join(' ')}" fill="${PAL[k]}" fill-opacity="${stacked ? .75 : .3}" />`; }
    g += `<polyline points="${pts.join(' ')}" fill="none" stroke="${PAL[k]}" stroke-width="2" stroke-linejoin="round" />`;
    if (stacked) base = top;
  });
  return wrap(g + (series.length > 1 ? legend(series.map(s => s.k)) : ''));
}
export function pie(items, inner = 0) {
  const total = sum(items.map(i => i.v)), cx = 150, cy = 150, r = 110;
  let a0 = -Math.PI / 2, g = '';
  items.forEach((it, k) => { const a1 = a0 + it.v / total * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0;
    const p = (a, rr) => `${cx + rr * Math.cos(a)} ${cy + rr * Math.sin(a)}`;
    g += `<path d="M${p(a0, r)} A${r} ${r} 0 ${big} 1 ${p(a1, r)} ${inner ? `L${p(a1, r * inner)} A${r * inner} ${r * inner} 0 ${big} 0 ${p(a0, r * inner)} Z` : `L${cx} ${cy} Z`}" fill="${PAL[k % PAL.length]}" stroke="#0b0d14" stroke-width="2" />`; a0 = a1; });
  const lg = items.map((it, k) => `<rect x="300" y="${50 + k * 26}" width="10" height="10" rx="2" fill="${PAL[k % PAL.length]}" />${txt(316, 59 + k * 26, `${short(it.k, 16)} · ${Math.round(it.v / total * 100)}%`, { anchor: 'start', fill: '#d9e1f5', size: 11 })}`).join('');
  return wrap(g + lg, '0 0 520 300');
}
export function scatter() {
  const pts = rows.filter(r => r.pop > 0), lx = Math.log10, x0 = lx(Math.min(...pts.map(p => p.pop))), x1 = lx(Math.max(...pts.map(p => p.pop)));
  const max = niceMax(Math.max(...pts.map(p => p.inc)));
  let g = yAxis(max) + [3, 4, 5, 6, 7].map(e => txt(M.l + (W - M.l - M.r) * (e - x0) / (x1 - x0), H - M.b + 14, '10^' + e)).filter((_, i) => true).join('');
  g += pts.map(p => `<circle cx="${M.l + (W - M.l - M.r) * (lx(p.pop) - x0) / (x1 - x0)}" cy="${py(p.inc, max)}" r="3" fill="${PAL[0]}" fill-opacity=".55" />`).join('');
  return wrap(g + txt(W / 2, H - 2, t('população (log) → incidência por 100 mil', 'population (log) → incidence per 100k'), { size: 9 }));
}
export function heat() {
  const top = [...rows].sort((a, b) => b.tot.dengue - a.tot.dengue).slice(0, 10), L = 92, cw = (W - L - M.r) / 52, ch = (H - M.t - M.b) / top.length;
  const max = Math.max(...top.flatMap(r => r.series.dengue)), c = v => { const k = Math.sqrt(v / max); return `rgba(64,209,245,${.06 + k * .94})`; };
  return wrap(top.map((r, i) => txt(L - 6, M.t + i * ch + ch / 2 + 3, short(r.name, 14), { anchor: 'end' }) + r.series.dengue.map((v, j) => `<rect x="${L + j * cw}" y="${M.t + i * ch}" width="${cw + .3}" height="${ch - 1}" fill="${c(v)}" />`).join('')).join('')
    + [1, 13, 26, 39, 52].map(w => txt(L + (w - .5) * cw, H - M.b + 14, 'W' + w)).join(''));
}
export function radar() {
  const cities = ['São Paulo', 'Guarulhos', 'Campinas'].map(n => rows.find(r => r.name === n)).filter(Boolean);
  const cx = 170, cy = 150, R = 105, axes = DIS, a = i => -Math.PI / 2 + i / axes.length * Math.PI * 2;
  const mx = axes.map(d => Math.max(...cities.map(c => c.tot[d] / c.pop * 1e5)) || 1);
  let g = [0.25, .5, .75, 1].map(f => `<polygon points="${axes.map((_, i) => `${cx + R * f * Math.cos(a(i))},${cy + R * f * Math.sin(a(i))}`).join(' ')}" fill="none" stroke="${GRID}" />`).join('');
  g += axes.map((d, i) => `<line x1="${cx}" y1="${cy}" x2="${cx + R * Math.cos(a(i))}" y2="${cy + R * Math.sin(a(i))}" stroke="${GRID}" />` + txt(cx + (R + 16) * Math.cos(a(i)), cy + (R + 16) * Math.sin(a(i)) + 3, DNAME[d])).join('');
  cities.forEach((c, k) => { const pts = axes.map((d, i) => { const v = c.tot[d] / c.pop * 1e5 / mx[i]; return `${cx + R * v * Math.cos(a(i))},${cy + R * v * Math.sin(a(i))}`; }).join(' ');
    g += `<polygon points="${pts}" fill="${PAL[k]}" fill-opacity=".22" stroke="${PAL[k]}" stroke-width="2" />`; });
  g += cities.map((c, k) => `<rect x="340" y="${100 + k * 24}" width="10" height="10" rx="2" fill="${PAL[k]}" />${txt(356, 109 + k * 24, c.name, { anchor: 'start', fill: '#d9e1f5', size: 11 })}`).join('');
  return wrap(g);
}
export function table() {
  const top = [...rows].sort((a, b) => b.c4 - a.c4).slice(0, 8);
  return `<div class="tbl"><table><thead><tr><th>${t('Município', 'Municipality')}</th><th>${t('População', 'Population')}</th><th>${t('Casos (4 sem.)', 'Cases (4 wk)')}</th><th>${t('Inc./100 mil', 'Inc./100k')}</th></tr></thead><tbody>${top.map(r => `<tr><td>${esc(r.name)}</td><td>${r.pop.toLocaleString()}</td><td>${r.c4.toLocaleString()}</td><td>${(r.c4 / r.pop * 1e5).toFixed(1)}</td></tr>`).join('')}</tbody></table></div>`;
}

// ---------- the catalogue: each chart + the AppKit (TypeScript/React) code that builds it ----------
export const q = (file, body) => `-- config/queries/${file}.sql  (adjust the table to your Unity Catalog)\n${body}`;
export const comp = (name, key, props) => `import { ${name} } from '@databricks/appkit-ui/react';\n\nexport function ${key.replace(/(^|_)(\w)/g, (_, __, c) => c.toUpperCase())}() {\n  return (\n    <${name}\n      queryKey="${key}"\n      parameters={{}}\n${props.map(p => '      ' + p).join('\n')}\n    />\n  );\n}`;
export const TBL = 'main.vigilancia.sinan_sp';
export const CHARTS = [
  { id: 'bar', cat: 'compare', comp: 'BarChart', title: ['Barras verticais', 'Vertical bars'], note: ['Compara categorias: os 10 municípios com mais casos de dengue nas últimas 4 semanas.', 'Compares categories: the 10 municipalities with the most dengue cases in the last 4 weeks.'],
    draw: () => bar([...rows].sort((a, b) => b.c4 - a.c4).slice(0, 10).map(r => ({ k: r.name, v: r.c4 }))),
    sql: q('top_municipios', `SELECT municipio AS name, SUM(casos) AS cases\nFROM ${TBL}\nWHERE agravo = 'dengue' AND semana_epi BETWEEN 9 AND 12\nGROUP BY municipio\nORDER BY cases DESC\nLIMIT 10`),
    tsx: comp('BarChart', 'top_municipios', ['xKey="name"', 'yKey="cases"', 'colorPalette="categorical"', 'title="Dengue cases, last 4 weeks"', 'height={320}']) },
  { id: 'barh', cat: 'compare', comp: 'BarChart', title: ['Barras horizontais', 'Horizontal bars'], note: ['Rótulos longos pedem barras horizontais: incidência por 100 mil entre municípios com 100 mil habitantes ou mais.', 'Long labels call for horizontal bars: incidence per 100k among municipalities with 100k+ inhabitants.'],
    draw: () => bar(rows.filter(r => r.pop >= 1e5).sort((a, b) => b.inc - a.inc).slice(0, 10).map(r => ({ k: r.name, v: r.inc })), { horizontal: true }),
    sql: q('incidencia_grandes', `SELECT municipio AS name, SUM(casos) / MAX(populacao) * 100000 AS incidence\nFROM ${TBL}\nWHERE agravo = 'dengue'\nGROUP BY municipio\nHAVING MAX(populacao) >= 100000\nORDER BY incidence DESC\nLIMIT 10`),
    tsx: comp('BarChart', 'incidencia_grandes', ['xKey="name"', 'yKey="incidence"', 'orientation="horizontal"', 'colorPalette="sequential"', 'height={360}']) },
  { id: 'stack', cat: 'part', comp: 'BarChart', title: ['Barras empilhadas', 'Stacked bars'], note: ['Composição por trimestre: casos de cada agravo no estado.', 'Composition per quarter: cases of each disease in the state.'],
    draw: () => stackedBar(['Q1', 'Q2', 'Q3', 'Q4'], DIS.map(d => ({ k: DNAME[d], v: [0, 1, 2, 3].map(qi => sum(weekly[d].slice(qi * 13, qi * 13 + 13))) }))),
    sql: q('casos_por_trimestre', `SELECT CONCAT('Q', CEIL(semana_epi / 13)) AS quarter, agravo, SUM(casos) AS cases\nFROM ${TBL}\nGROUP BY 1, 2\nORDER BY 1`),
    tsx: comp('BarChart', 'casos_por_trimestre', ['xKey="quarter"', 'yKey="cases"', 'stacked', 'showLegend', 'colorPalette="categorical"']) },
  { id: 'line', cat: 'time', comp: 'LineChart', title: ['Linha suavizada', 'Smoothed line'], note: ['Série semanal de dengue no estado, o gráfico clássico de tendência.', 'Weekly dengue series for the state, the classic trend chart.'],
    draw: () => line([{ k: 'Dengue', v: weekly.dengue }]),
    sql: q('dengue_semanal', `SELECT semana_epi AS week, SUM(casos) AS cases\nFROM ${TBL}\nWHERE agravo = 'dengue'\nGROUP BY semana_epi\nORDER BY semana_epi`),
    tsx: comp('LineChart', 'dengue_semanal', ['xKey="week"', 'yKey="cases"', 'smooth', 'showSymbol={false}', 'height={320}']) },
  { id: 'multi', cat: 'time', comp: 'LineChart', title: ['Várias linhas', 'Multi-series line'], note: ['Quatro agravos no mesmo eixo. Em query mode, passe várias colunas em yKey.', 'Four diseases on one axis. In query mode, pass several columns to yKey.'],
    draw: () => line(DIS.map(d => ({ k: DNAME[d], v: weekly[d] }))),
    sql: q('agravos_semanal', `SELECT semana_epi AS week,\n  SUM(IF(agravo = 'dengue', casos, 0)) AS dengue,\n  SUM(IF(agravo = 'chikungunya', casos, 0)) AS chikungunya,\n  SUM(IF(agravo = 'zika', casos, 0)) AS zika,\n  SUM(IF(agravo = 'leptospirose', casos, 0)) AS leptospirosis\nFROM ${TBL}\nGROUP BY semana_epi\nORDER BY semana_epi`),
    tsx: comp('LineChart', 'agravos_semanal', ['xKey="week"', 'yKey={["dengue", "chikungunya", "zika", "leptospirosis"]}', 'showLegend', 'colorPalette="categorical"']) },
  { id: 'area', cat: 'time', comp: 'AreaChart', title: ['Área', 'Area'], note: ['Dá peso ao volume acumulado ao longo do tempo.', 'Gives weight to the accumulated volume over time.'],
    draw: () => line([{ k: 'Dengue', v: weekly.dengue }], { area: true }),
    sql: q('dengue_semanal', `SELECT semana_epi AS week, SUM(casos) AS cases\nFROM ${TBL}\nWHERE agravo = 'dengue'\nGROUP BY semana_epi\nORDER BY semana_epi`),
    tsx: comp('AreaChart', 'dengue_semanal', ['xKey="week"', 'yKey="cases"', 'smooth', 'height={320}']) },
  { id: 'areas', cat: 'time', comp: 'AreaChart', title: ['Área empilhada', 'Stacked area'], note: ['Mostra o total e a participação de cada agravo semana a semana.', 'Shows the total and each disease share week by week.'],
    draw: () => line(DIS.map(d => ({ k: DNAME[d], v: weekly[d] })), { area: true, stacked: true }),
    sql: q('agravos_semanal', `-- same wide query as the multi-series line`),
    tsx: comp('AreaChart', 'agravos_semanal', ['xKey="week"', 'yKey={["dengue", "chikungunya", "zika", "leptospirosis"]}', 'stacked', 'showLegend']) },
  { id: 'pie', cat: 'part', comp: 'PieChart', title: ['Pizza', 'Pie'], note: ['Parte do todo: peso de cada agravo no ano. Poucas fatias, senão use barras.', 'Part of a whole: weight of each disease in the year. Few slices, otherwise use bars.'],
    draw: () => pie(DIS.map(d => ({ k: DNAME[d], v: sum(weekly[d]) }))),
    sql: q('casos_por_agravo', `SELECT agravo AS disease, SUM(casos) AS cases\nFROM ${TBL}\nGROUP BY agravo`),
    tsx: comp('PieChart', 'casos_por_agravo', ['xKey="disease"', 'yKey="cases"', 'showLabels', 'labelPosition="outside"']) },
  { id: 'donut', cat: 'part', comp: 'DonutChart', title: ['Rosca', 'Donut'], note: ['Concentração: os 5 municípios com mais casos de dengue contra o resto do estado.', 'Concentration: the 5 municipalities with the most dengue cases against the rest of the state.'],
    draw: () => { const s = [...rows].sort((a, b) => b.tot.dengue - a.tot.dengue), top = s.slice(0, 5); return pie([...top.map(r => ({ k: r.name, v: r.tot.dengue })), { k: t('Demais', 'Others'), v: sum(s.slice(5).map(r => r.tot.dengue)) }], .58); },
    sql: q('concentracao_dengue', `WITH r AS (\n  SELECT municipio, SUM(casos) AS cases, ROW_NUMBER() OVER (ORDER BY SUM(casos) DESC) AS rk\n  FROM ${TBL} WHERE agravo = 'dengue' GROUP BY municipio)\nSELECT IF(rk <= 5, municipio, 'Others') AS name, SUM(cases) AS cases\nFROM r GROUP BY 1`),
    tsx: comp('DonutChart', 'concentracao_dengue', ['xKey="name"', 'yKey="cases"', 'innerRadius="58%"', 'showLabels']) },
  { id: 'scatter', cat: 'corr', comp: 'ScatterChart', title: ['Dispersão', 'Scatter'], note: ['Correlação: população contra incidência, um ponto por município (645).', 'Correlation: population against incidence, one point per municipality (645).'],
    draw: scatter,
    sql: q('populacao_vs_incidencia', `SELECT municipio, MAX(populacao) AS population,\n       SUM(casos) / MAX(populacao) * 100000 AS incidence\nFROM ${TBL}\nWHERE agravo = 'dengue'\nGROUP BY municipio`),
    tsx: comp('ScatterChart', 'populacao_vs_incidencia', ['xKey="population"', 'yKey="incidence"', 'symbolSize={8}', 'options={{ xAxis: { type: \'log\' } }}']) },
  { id: 'heat', cat: 'matrix', comp: 'HeatmapChart', title: ['Mapa de calor', 'Heatmap'], note: ['Matriz município × semana: onde e quando a dengue pesou.', 'Municipality × week matrix: where and when dengue weighed most.'],
    draw: heat,
    sql: q('dengue_matriz', `SELECT municipio, semana_epi AS week, SUM(casos) AS cases\nFROM ${TBL}\nWHERE agravo = 'dengue'\n  AND municipio IN (SELECT municipio FROM ${TBL} WHERE agravo = 'dengue'\n                    GROUP BY municipio ORDER BY SUM(casos) DESC LIMIT 10)\nGROUP BY 1, 2`),
    tsx: comp('HeatmapChart', 'dengue_matriz', ['xKey="week"', 'yAxisKey="municipio"', 'yKey="cases"', 'colorPalette="sequential"', 'height={360}']) },
  { id: 'radar', cat: 'compare', comp: 'RadarChart', title: ['Radar', 'Radar'], note: ['Perfil multidimensional: incidência por agravo em três grandes cidades (cada eixo normalizado).', 'Multi-dimensional profile: incidence per disease in three large cities (each axis normalised).'],
    draw: radar,
    sql: q('perfil_cidades', `SELECT agravo AS disease,\n  SUM(IF(municipio = 'São Paulo', casos, 0)) / MAX(IF(municipio = 'São Paulo', populacao, NULL)) * 100000 AS sao_paulo,\n  SUM(IF(municipio = 'Guarulhos', casos, 0)) / MAX(IF(municipio = 'Guarulhos', populacao, NULL)) * 100000 AS guarulhos,\n  SUM(IF(municipio = 'Campinas', casos, 0)) / MAX(IF(municipio = 'Campinas', populacao, NULL)) * 100000 AS campinas\nFROM ${TBL} GROUP BY agravo`),
    tsx: comp('RadarChart', 'perfil_cidades', ['xKey="disease"', 'yKey={["sao_paulo", "guarulhos", "campinas"]}', 'showArea', 'showLegend']) },
  { id: 'table', cat: 'table', comp: 'DataTable', title: ['Tabela de dados', 'Data table'], note: ['Quando o número exato importa: filtro, paginação e ordenação prontos.', 'When the exact number matters: filter, pagination and sorting built in.'],
    draw: table,
    sql: q('ranking_municipios', `SELECT municipio AS Municipality, MAX(populacao) AS Population,\n       SUM(casos) AS Cases, ROUND(SUM(casos) / MAX(populacao) * 100000, 1) AS \`Inc/100k\`\nFROM ${TBL}\nWHERE agravo = 'dengue' AND semana_epi BETWEEN 9 AND 12\nGROUP BY municipio ORDER BY Cases DESC`),
    tsx: `import { DataTable } from '@databricks/appkit-ui/react';\n\nexport function RankingMunicipios() {\n  return (\n    <DataTable\n      queryKey="ranking_municipios"\n      parameters={{}}\n      filterColumn="Municipality"\n      filterPlaceholder="Filter by municipality..."\n      pageSize={10}\n    />\n  );\n}` },
];

export const SCAFFOLD = `# 1. scaffold an AppKit app with the analytics plugin (confirm keys with: databricks apps manifest)
databricks apps init --name graph-gallery --features analytics \\
  --set analytics.sql-warehouse.id=<WAREHOUSE_ID> --profile <PROFILE>

# 2. put each query above in config/queries/<name>.sql, then generate the types
npm run typegen

# 3. paste the component in client/src/App.tsx, validate and deploy
databricks apps validate --profile <PROFILE>`;
