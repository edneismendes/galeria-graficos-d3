// D3 versions of the chart types AppKit has no native component for.
// Every snippet below is a STRING: the gallery runs exactly this text (new Function) and also shows it to the reader,
// so the code on the page is the code that drew the figure. Snippets receive (d3, svg, D, sankey, sankeyLinkHorizontal, hexbin).
// `D` is the data bundle (real Sinan counts for São Paulo) plus the tiny helpers in HELPERS.

export const HELPERS = `// shared helpers (D.m = margins, D.axis = styled axes, D.kde = density estimate, D.corr = Pearson, D.text = label)
D.m = { l: 46, r: 12, t: 12, b: 30 };
D.axis = (svg, x, y) => {
  const m = D.m, ink = g => { g.selectAll('text').attr('fill', '#9aa3b8'); g.selectAll('line,path').attr('stroke', 'rgba(255,255,255,.25)'); };
  if (x) svg.append('g').attr('transform', 'translate(0,' + (300 - m.b) + ')').call(d3.axisBottom(x).ticks(6)).call(ink);
  if (y) svg.append('g').attr('transform', 'translate(' + m.l + ',0)').call(d3.axisLeft(y).ticks(5)).call(ink);
};
D.kde = (v, [lo, hi], n = 60) => {
  const bw = 1.06 * d3.deviation(v) * v.length ** -0.2 || 1;
  return d3.range(n).map(i => { const t = lo + (hi - lo) * i / (n - 1); return [t, d3.mean(v, d => Math.exp(-0.5 * ((t - d) / bw) ** 2)) / (bw * 2.5066)]; });
};
D.corr = (a, b) => { const ma = d3.mean(a), mb = d3.mean(b); return d3.sum(a, (x, i) => (x - ma) * (b[i] - mb)) / Math.sqrt(d3.sum(a, x => (x - ma) ** 2) * d3.sum(b, x => (x - mb) ** 2)); };
D.text = (svg, x, y, s, anchor) => svg.append('text').attr('x', x).attr('y', y).attr('fill', '#9aa3b8').attr('font-size', 10).attr('text-anchor', anchor || 'middle').text(s);
D.top = (n, key) => D.rows.filter(r => r.pop > 0).sort((a, b) => key(b) - key(a)).slice(0, n);`;

export const D3 = {
  density: `const { rows, clip, m, PAL } = D, v = rows.filter(r => r.pop > 0).map(r => Math.min(r.inc, clip));
const x = d3.scaleLinear([0, clip], [m.l, 520 - m.r]), k = D.kde(v, [0, clip]);
const y = d3.scaleLinear([0, d3.max(k, d => d[1]) * 1.1], [300 - m.b, m.t]);
svg.append('path').attr('d', d3.area().x(d => x(d[0])).y0(300 - m.b).y1(d => y(d[1])).curve(d3.curveBasis)(k))
  .attr('fill', PAL[0]).attr('fill-opacity', .35).attr('stroke', PAL[0]);
D.axis(svg, x);`,

  boxplot: `const { rows, CLASSES, cls, clip, m, PAL } = D;
const x = d3.scaleBand(CLASSES, [m.l, 520 - m.r]).padding(.4), y = d3.scaleLinear([0, clip], [300 - m.b, m.t]);
CLASSES.forEach((c, i) => {
  const v = rows.filter(r => r.pop > 0 && cls(r) === i).map(r => Math.min(r.inc, clip)).sort(d3.ascending);
  const [lo, q1, md, q3, hi] = [.05, .25, .5, .75, .95].map(p => d3.quantileSorted(v, p)), cx = x(c) + x.bandwidth() / 2;
  svg.append('line').attr('x1', cx).attr('x2', cx).attr('y1', y(lo)).attr('y2', y(hi)).attr('stroke', '#9aa3b8');
  svg.append('rect').attr('x', x(c)).attr('y', y(q3)).attr('width', x.bandwidth()).attr('height', y(q1) - y(q3))
    .attr('rx', 3).attr('fill', PAL[i]).attr('fill-opacity', .55).attr('stroke', PAL[i]);
  svg.append('line').attr('x1', x(c)).attr('x2', x(c) + x.bandwidth()).attr('y1', y(md)).attr('y2', y(md)).attr('stroke', '#fff').attr('stroke-width', 2);
});
D.axis(svg, x, y);`,

  violin: `const { rows, CLASSES, cls, clip, m, PAL } = D;
const x = d3.scaleBand(CLASSES, [m.l, 520 - m.r]), y = d3.scaleLinear([0, clip], [300 - m.b, m.t]);
CLASSES.forEach((c, i) => {
  const v = rows.filter(r => r.pop > 0 && cls(r) === i).map(r => Math.min(r.inc, clip)), k = D.kde(v, [0, clip], 40);
  const w = d3.scaleLinear([0, d3.max(k, d => d[1])], [0, x.bandwidth() * .45]), cx = x(c) + x.bandwidth() / 2;
  svg.append('path').attr('d', d3.area().y(d => y(d[0])).x0(d => cx - w(d[1])).x1(d => cx + w(d[1])).curve(d3.curveBasis)(k))
    .attr('fill', PAL[i]).attr('fill-opacity', .5).attr('stroke', PAL[i]);
});
D.axis(svg, x, y);`,

  ridgeline: `const { rows, CLASSES, cls, clip, m, PAL } = D, x = d3.scaleLinear([0, clip], [m.l, 520 - m.r]);
CLASSES.forEach((c, i) => {
  const v = rows.filter(r => r.pop > 0 && cls(r) === i).map(r => Math.min(r.inc, clip)), k = D.kde(v, [0, clip], 50);
  const base = 90 + i * 56, h = d3.scaleLinear([0, d3.max(k, d => d[1])], [0, 78]);
  svg.append('path').attr('d', d3.area().x(d => x(d[0])).y0(base).y1(d => base - h(d[1])).curve(d3.curveBasis)(k))
    .attr('fill', PAL[i]).attr('fill-opacity', .6).attr('stroke', PAL[i]);
  D.text(svg, m.l - 6, base - 2, c, 'end');
});
D.axis(svg, x);`,

  density2d: `const { rows, clip, m } = D, pts = rows.filter(r => r.pop > 0);
const x = d3.scaleLinear(d3.extent(pts, r => Math.log10(r.pop)), [m.l, 520 - m.r]), y = d3.scaleLinear([0, clip], [300 - m.b, m.t]);
const bands = d3.contourDensity().x(r => x(Math.log10(r.pop))).y(r => y(Math.min(r.inc, clip)))
  .size([520, 300]).bandwidth(12).thresholds(10)(pts);
const c = d3.scaleSequential(d3.interpolateRgb('#12324a', '#40d1f5')).domain([0, bands.length]);
svg.selectAll('path').data(bands).join('path').attr('d', d3.geoPath()).attr('fill', (d, i) => c(i)).attr('fill-opacity', .85);
D.axis(svg, x, y);
D.text(svg, 285, 296, 'log10(population) → incidence');`,

  marginal: `const { rows, clip, PAL } = D, pts = rows.filter(r => r.pop > 0), L = 40, T = 62, R = 66, B = 26;
const x = d3.scaleLinear(d3.extent(pts, r => Math.log10(r.pop)), [L, 520 - R]), y = d3.scaleLinear([0, clip], [300 - B, T]);
svg.selectAll('circle').data(pts).join('circle').attr('cx', r => x(Math.log10(r.pop))).attr('cy', r => y(Math.min(r.inc, clip)))
  .attr('r', 2.4).attr('fill', PAL[0]).attr('fill-opacity', .5);
const hx = d3.bin().value(r => Math.log10(r.pop)).domain(x.domain()).thresholds(18)(pts);
const hy = d3.bin().value(r => Math.min(r.inc, clip)).domain([0, clip]).thresholds(18)(pts);
const ax = d3.scaleLinear([0, d3.max(hx, b => b.length)], [0, 48]), ay = d3.scaleLinear([0, d3.max(hy, b => b.length)], [0, 54]);
svg.selectAll('.top').data(hx).join('rect').attr('x', b => x(b.x0) + 1).attr('width', b => Math.max(0, x(b.x1) - x(b.x0) - 2))
  .attr('y', b => T - 6 - ax(b.length)).attr('height', b => ax(b.length)).attr('fill', PAL[1]);
svg.selectAll('.right').data(hy).join('rect').attr('x', 520 - R + 6).attr('y', b => y(b.x1) + 1)
  .attr('height', b => Math.max(0, y(b.x0) - y(b.x1) - 2)).attr('width', b => ay(b.length)).attr('fill', PAL[1]);`,

  connected: `const { weekly, weeks, m, PAL } = D, idx = weeks.filter((w, i) => i % 3 === 0);
const x = d3.scaleLinear([0, d3.max(weekly.chikungunya)], [m.l, 520 - m.r]), y = d3.scaleLinear([0, d3.max(weekly.dengue)], [300 - m.b, m.t]);
const p = idx.map(w => [x(weekly.chikungunya[w - 1]), y(weekly.dengue[w - 1])]);
svg.append('path').attr('d', d3.line().curve(d3.curveCatmullRom)(p)).attr('fill', 'none').attr('stroke', PAL[1]);
svg.selectAll('circle').data(p).join('circle').attr('cx', d => d[0]).attr('cy', d => d[1]).attr('r', 3.6)
  .attr('fill', PAL[0]).attr('fill-opacity', (d, i) => .3 + .7 * i / p.length);
D.axis(svg, x, y);
D.text(svg, 285, 296, 'chikungunya → dengue, every 3 weeks (darker = earlier)');`,

  smallmult: `const { weekly, DIS, NAMES, PAL } = D, w = 245, h = 140;
DIS.forEach((d, k) => {
  const g = svg.append('g').attr('transform', 'translate(' + (10 + (k % 2) * (w + 10)) + ',' + (6 + Math.floor(k / 2) * (h + 10)) + ')');
  const x = d3.scaleLinear([1, 52], [8, w - 8]), y = d3.scaleLinear([0, d3.max(weekly[d])], [h - 12, 26]);
  g.append('rect').attr('width', w).attr('height', h).attr('rx', 8).attr('fill', 'rgba(255,255,255,.03)').attr('stroke', 'rgba(255,255,255,.1)');
  g.append('path').attr('d', d3.line().x((v, i) => x(i + 1)).y(v => y(v))(weekly[d])).attr('fill', 'none').attr('stroke', PAL[k]).attr('stroke-width', 2);
  g.append('text').attr('x', 10).attr('y', 17).attr('fill', '#d9e1f5').attr('font-size', 11).text(NAMES[d]);
});`,

  stream: `const { weekly, weeks, DIS, m, PAL } = D;
const data = weeks.map((w, i) => Object.fromEntries(DIS.map(d => [d, weekly[d][i]])));
const stack = d3.stack().keys(DIS).offset(d3.stackOffsetWiggle).order(d3.stackOrderInsideOut)(data);
const x = d3.scaleLinear([1, 52], [m.l, 520 - m.r]);
const y = d3.scaleLinear([d3.min(stack, s => d3.min(s, d => d[0])), d3.max(stack, s => d3.max(s, d => d[1]))], [300 - m.b, m.t]);
svg.selectAll('path').data(stack).join('path')
  .attr('d', d3.area().x((d, i) => x(i + 1)).y0(d => y(d[0])).y1(d => y(d[1])).curve(d3.curveBasis))
  .attr('fill', s => PAL[DIS.indexOf(s.key)]).attr('fill-opacity', .85);
D.axis(svg, x);`,

  bubble: `const { rows, clip, m, PAL } = D, pts = rows.filter(r => r.pop > 0 && r.c4 > 0).sort((a, b) => b.c4 - a.c4);
const x = d3.scaleLinear(d3.extent(pts, r => Math.log10(r.pop)), [m.l + 10, 520 - m.r - 10]), y = d3.scaleLinear([0, clip], [300 - m.b, m.t]);
const size = d3.scaleSqrt([0, d3.max(pts, r => r.c4)], [2, 18]);   // area, not radius, carries the value
svg.selectAll('circle').data(pts).join('circle').attr('cx', r => x(Math.log10(r.pop))).attr('cy', r => y(Math.min(r.inc, clip)))
  .attr('r', r => size(r.c4)).attr('fill', PAL[1]).attr('fill-opacity', .45).attr('stroke', PAL[1]);
D.axis(svg, x, y);
D.text(svg, 285, 296, 'log10(population) × incidence · size = cases');`,

  scatter3d: `const { rows, clip, PAL } = D, pts = rows.filter(r => r.pop > 0 && r.c4 > 0);
const nx = d3.scaleLinear(d3.extent(pts, r => Math.log10(r.pop)), [-1, 1]), ny = d3.scaleLinear([0, clip], [-1, 1]), nz = d3.scaleLog([1, d3.max(pts, r => r.c4)], [-1, 1]);
const a = .7, b = .45;   // yaw and pitch of the camera
const P = ([x, y, z]) => { const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a); return [260 + 105 * X, 150 - 105 * (y * Math.cos(b) - Z * Math.sin(b))]; };
const edges =[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
const C = d3.cross([-1, 1], [-1, 1]).flatMap(([u, v]) => [[-1, u, v], [1, u, v]]);
svg.selectAll('line').data(edges).join('line').attr('stroke', 'rgba(255,255,255,.2)')
  .attr('x1', e => P(C[e[0]])[0]).attr('y1', e => P(C[e[0]])[1]).attr('x2', e => P(C[e[1]])[0]).attr('y2', e => P(C[e[1]])[1]);
const Q = pts.map(r => P([nx(Math.log10(r.pop)), ny(Math.min(r.inc, clip)), nz(Math.max(1, r.c4))]));
svg.selectAll('circle').data(Q).join('circle').attr('cx', q => q[0]).attr('cy', q => q[1]).attr('r', 2.6).attr('fill', PAL[0]).attr('fill-opacity', .6);
D.text(svg, 260, 292, 'x = log population · y = incidence · depth = cases');`,

  pca: `const { rows, DIS, cls, PAL } = D, rs = rows.filter(r => r.pop > 0);
const X = rs.map(r => DIS.map(d => Math.log10(1 + r.tot[d] / r.pop * 1e5)));
const mu = DIS.map((_, j) => d3.mean(X, x => x[j])), sd = DIS.map((_, j) => d3.deviation(X, x => x[j]) || 1);
const Z = X.map(x => x.map((v, j) => (v - mu[j]) / sd[j])), C = DIS.map((_, a) => DIS.map((_, b) => d3.mean(Z, z => z[a] * z[b])));
const mul = v => C.map(r => d3.sum(r, (c, j) => c * v[j])), unit = v => { const n = Math.hypot(...v); return v.map(x => x / n); };
let v1 = [1, 1, 1, 1], v2 = [1, -1, .5, -.5];   // power iteration finds the two leading eigenvectors
for (let i = 0; i < 80; i++) { v1 = unit(mul(v1)); const dp = d3.sum(v2, (x, j) => x * v1[j]); v2 = unit(mul(v2.map((x, j) => x - dp * v1[j]))); }
const S = Z.map(z => [d3.sum(z, (x, j) => x * v1[j]), d3.sum(z, (x, j) => x * v2[j])]), e = d3.max(S.flat(), Math.abs);
const x = d3.scaleLinear([-e, e], [46, 508]), y = d3.scaleLinear([-e, e], [270, 14]);
svg.selectAll('circle').data(S).join('circle').attr('cx', s => x(s[0])).attr('cy', s => y(s[1])).attr('r', 2.8)
  .attr('fill', (s, i) => PAL[cls(rs[i])]).attr('fill-opacity', .6);
D.axis(svg, x, y);
D.text(svg, 285, 296, 'PC1 → PC2 · colour = population band');`,

  correlogram: `const { rows, DIS, NAMES, PAL } = D, rs = rows.filter(r => r.pop > 0), v = DIS.map(d => rs.map(r => r.tot[d] / r.pop * 1e5));
const S = 62, ox = 130, oy = 34;
DIS.forEach((d, i) => {
  D.text(svg, ox - 8, oy + i * S + S / 2 + 3, NAMES[d], 'end'); D.text(svg, ox + i * S + S / 2, oy - 8, NAMES[d].slice(0, 7));
  DIS.forEach((e, j) => {
    const r = D.corr(v[i], v[j]);
    svg.append('circle').attr('cx', ox + j * S + S / 2).attr('cy', oy + i * S + S / 2).attr('r', 4 + 24 * Math.abs(r))
      .attr('fill', r >= 0 ? PAL[0] : PAL[2]).attr('fill-opacity', .6);
    D.text(svg, ox + j * S + S / 2, oy + i * S + S / 2 + 3, r.toFixed(2));
  });
});`,

  lollipop: `const { PAL } = D, top = D.top(10, r => r.c4);
const y = d3.scaleBand(top.map(r => r.name), [12, 270]).padding(.5), x = d3.scaleLinear([0, top[0].c4], [100, 490]), cy = r => y(r.name) + y.bandwidth() / 2;
svg.selectAll('line').data(top).join('line').attr('x1', 100).attr('x2', r => x(r.c4)).attr('y1', cy).attr('y2', cy).attr('stroke', PAL[1]).attr('stroke-width', 2);
svg.selectAll('circle').data(top).join('circle').attr('cx', r => x(r.c4)).attr('cy', cy).attr('r', 5).attr('fill', PAL[0]);
svg.selectAll('text').data(top).join('text').attr('x', 94).attr('y', r => cy(r) + 3).attr('text-anchor', 'end')
  .attr('fill', '#9aa3b8').attr('font-size', 10).text(r => r.name.slice(0, 14));`,

  treemap: `const { rows, PAL } = D, s = rows.slice().sort((a, b) => b.tot.dengue - a.tot.dengue);
const items = [...s.slice(0, 14).map(r => ({ name: r.name, v: r.tot.dengue })), { name: 'Others', v: d3.sum(s.slice(14), r => r.tot.dengue) }];
const root = d3.treemap().size([500, 280]).padding(2).round(true)(d3.hierarchy({ children: items }).sum(d => d.v));
const g = svg.selectAll('g').data(root.leaves()).join('g').attr('transform', d => 'translate(' + (d.x0 + 10) + ',' + (d.y0 + 10) + ')');
g.append('rect').attr('width', d => d.x1 - d.x0).attr('height', d => d.y1 - d.y0).attr('rx', 4).attr('fill', (d, i) => PAL[i % 6]).attr('fill-opacity', .7);
g.filter(d => d.x1 - d.x0 > 60 && d.y1 - d.y0 > 22).append('text').attr('x', 6).attr('y', 16).attr('fill', '#fff').attr('font-size', 11)
  .text(d => d.data.name.slice(0, Math.floor((d.x1 - d.x0) / 7)));`,

  waffle: `const { weekly, DIS, NAMES, PAL } = D, tot = DIS.map(d => d3.sum(weekly[d])), T = d3.sum(tot), edges = d3.cumsum(tot).map(c => c / T * 100);
const cells = d3.range(100).map(i => Math.min(DIS.length - 1, d3.bisect(edges, i)));
svg.selectAll('rect').data(cells).join('rect').attr('x', (d, i) => 40 + (i % 10) * 25).attr('y', (d, i) => 16 + Math.floor(i / 10) * 25)
  .attr('width', 22).attr('height', 22).attr('rx', 4).attr('fill', d => PAL[d]);
DIS.forEach((d, k) => {
  svg.append('rect').attr('x', 322).attr('y', 70 + k * 26).attr('width', 11).attr('height', 11).attr('rx', 3).attr('fill', PAL[k]);
  D.text(svg, 340, 80 + k * 26, NAMES[d] + ' · ' + Math.round(tot[k] / T * 100) + '%', 'start');
});
D.text(svg, 322, 54, 'each square = 1%', 'start');`,

  sankey: `const { rows, CLASSES, cls, PAL } = D, pts = rows.filter(r => r.pop > 0), LV = ['Low incidence', 'Mid incidence', 'High incidence'];
const level = d3.scaleQuantile(pts.map(r => r.inc), [0, 1, 2]);   // terciles of dengue incidence
const nodes = [...CLASSES, ...LV].map(name => ({ name })), links = [];
d3.rollup(pts, v => v.length, r => cls(r), r => level(r.inc)).forEach((byLevel, c) => byLevel.forEach((n, j) => links.push({ source: c, target: CLASSES.length + j, value: n })));
const g = sankey().nodeWidth(14).nodePadding(16).extent([[70, 10], [440, 290]])({ nodes, links });
svg.append('g').selectAll('path').data(g.links).join('path').attr('d', sankeyLinkHorizontal()).attr('fill', 'none')
  .attr('stroke', d => PAL[d.source.index]).attr('stroke-opacity', .45).attr('stroke-width', d => Math.max(1, d.width));
svg.append('g').selectAll('rect').data(g.nodes).join('rect').attr('x', d => d.x0).attr('y', d => d.y0).attr('width', d => d.x1 - d.x0)
  .attr('height', d => d.y1 - d.y0).attr('fill', (d, i) => PAL[i % 6]);
svg.append('g').selectAll('text').data(g.nodes).join('text').attr('x', d => d.x0 < 200 ? d.x0 - 6 : d.x1 + 6).attr('y', d => (d.y0 + d.y1) / 2 + 3)
  .attr('text-anchor', d => d.x0 < 200 ? 'end' : 'start').attr('fill', '#d9e1f5').attr('font-size', 10).text(d => d.name);`,

  choropleth: `const { rows, geo, clip } = D, byCode = new Map(rows.map(r => [r.code, r]));
const color = d3.scaleSequential(d3.interpolateRgb('#12324a', '#40d1f5')).domain([0, clip]);
const path = d3.geoPath(d3.geoMercator().fitExtent([[10, 10], [510, 290]], geo));
svg.selectAll('path').data(geo.features).join('path').attr('d', path).attr('stroke', 'rgba(0,0,0,.25)').attr('stroke-width', .3)
  .attr('fill', f => { const r = byCode.get(String(f.properties.CD_MUN).slice(0, 6)); return r ? color(Math.min(r.inc, clip)) : '#222'; });
D.text(svg, 260, 296, 'dengue incidence per 100k, by municipality');`,

  cartogram: `const { rows, geo, clip } = D, pts = rows.filter(r => r.lat), proj = d3.geoMercator().fitExtent([[20, 20], [500, 280]], geo);
const radius = d3.scaleSqrt([0, d3.max(pts, p => p.pop)], [1.5, 26]), at = p => proj([p.lon, p.lat]);
const nodes = pts.map(p => ({ p, x: at(p)[0], y: at(p)[1], r: radius(p.pop) }));   // Dorling cartogram: circle area = population
const sim = d3.forceSimulation(nodes).force('x', d3.forceX(n => at(n.p)[0]).strength(.6)).force('y', d3.forceY(n => at(n.p)[1]).strength(.6))
  .force('collide', d3.forceCollide(n => n.r + .4)).stop();
for (let i = 0; i < 160; i++) sim.tick();
const color = d3.scaleSequential(d3.interpolateRgb('#12324a', '#ff6b5b')).domain([0, clip]);
svg.selectAll('circle').data(nodes).join('circle').attr('cx', n => n.x).attr('cy', n => n.y).attr('r', n => n.r)
  .attr('fill', n => color(Math.min(n.p.inc, clip))).attr('fill-opacity', .85);
D.text(svg, 260, 296, 'circle area = population · colour = dengue incidence');`,

  bubblemap: `const { rows, geo, PAL } = D, pts = rows.filter(r => r.lat && r.c4 > 0), proj = d3.geoMercator().fitExtent([[10, 10], [510, 290]], geo);
svg.append('path').attr('d', d3.geoPath(proj)({ type: 'FeatureCollection', features: geo.features })).attr('fill', 'rgba(255,255,255,.05)').attr('stroke', 'rgba(255,255,255,.12)').attr('stroke-width', .3);
const size = d3.scaleSqrt([0, d3.max(pts, r => r.c4)], [1.5, 22]);
svg.selectAll('circle').data(pts.sort((a, b) => b.c4 - a.c4)).join('circle').attr('cx', r => proj([r.lon, r.lat])[0]).attr('cy', r => proj([r.lon, r.lat])[1])
  .attr('r', r => size(r.c4)).attr('fill', PAL[2]).attr('fill-opacity', .45).attr('stroke', PAL[2]);`,

  hexmap: `const { rows, geo } = D, pts = rows.filter(r => r.lat), proj = d3.geoMercator().fitExtent([[10, 10], [510, 290]], geo);
const bins = hexbin().x(p => proj([p.lon, p.lat])[0]).y(p => proj([p.lon, p.lat])[1]).radius(9).extent([[0, 0], [520, 300]])(pts);
const total = b => d3.sum(b, p => p.c4), color = d3.scaleSequential(d3.interpolateRgb('#12324a', '#40d1f5')).domain([0, Math.sqrt(d3.max(bins, total))]);
svg.selectAll('path').data(bins).join('path').attr('transform', b => 'translate(' + b.x + ',' + b.y + ')').attr('d', hexbin().radius(9).hexagon(8.4))
  .attr('fill', b => color(Math.sqrt(total(b)))).attr('stroke', 'rgba(0,0,0,.25)');
D.text(svg, 260, 296, 'cases in the last 4 weeks per hexagon');`,

  connmap: `const { rows, geo, PAL } = D, proj = d3.geoMercator().fitExtent([[10, 10], [510, 290]], geo), path = d3.geoPath(proj);
const cap = rows.find(r => r.name === 'São Paulo'), top = rows.filter(r => r !== cap && r.lat).sort((a, b) => b.c4 - a.c4).slice(0, 12);
svg.append('path').attr('d', path({ type: 'FeatureCollection', features: geo.features })).attr('fill', 'rgba(255,255,255,.05)').attr('stroke', 'rgba(255,255,255,.12)').attr('stroke-width', .3);
svg.selectAll('.link').data(top).join('path').attr('fill', 'none').attr('stroke', PAL[2]).attr('stroke-opacity', .7).attr('stroke-width', r => 1 + Math.sqrt(r.c4) / 12)
  .attr('d', r => path({ type: 'LineString', coordinates: [[cap.lon, cap.lat], [r.lon, r.lat]] }));
svg.selectAll('circle').data([cap, ...top]).join('circle').attr('cx', r => proj([r.lon, r.lat])[0]).attr('cy', r => proj([r.lon, r.lat])[1]).attr('r', 4).attr('fill', PAL[3]);
D.text(svg, 260, 296, 'illustrative: capital → 12 municipalities with most cases (not real mobility)');`,

  network: `const { PAL } = D, top = D.top(60, r => r.pop), nodes = top.map(r => ({ r })), links = [];
for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) if (D.corr(top[i].series.dengue, top[j].series.dengue) > .93) links.push({ source: i, target: j });
const sim = d3.forceSimulation(nodes).force('link', d3.forceLink(links).distance(38)).force('charge', d3.forceManyBody().strength(-34)).force('x', d3.forceX(260).strength(.1)).force('y', d3.forceY(150).strength(.18)).stop();
for (let i = 0; i < 200; i++) sim.tick();
nodes.forEach(n => { n.x = Math.max(10, Math.min(510, n.x)); n.y = Math.max(10, Math.min(290, n.y)); });   // keep stragglers inside the frame   // municipalities linked when their weekly dengue curves move together (r > .93)
svg.selectAll('line').data(links).join('line').attr('x1', l => l.source.x).attr('y1', l => l.source.y).attr('x2', l => l.target.x).attr('y2', l => l.target.y).attr('stroke', 'rgba(255,255,255,.18)');
svg.selectAll('circle').data(nodes).join('circle').attr('cx', n => n.x).attr('cy', n => n.y).attr('r', n => 3 + Math.sqrt(n.r.pop) / 180).attr('fill', PAL[0]).attr('fill-opacity', .75);`,

  chord: `const { rows, DIS, NAMES, PAL } = D, rs = rows.filter(r => r.pop > 0), med = DIS.map(d => d3.median(rs, r => r.tot[d] / r.pop));
const high = r => DIS.map((d, i) => r.tot[d] / r.pop > med[i]);   // above the state median incidence for that disease
const matrix = DIS.map((_, i) => DIS.map((_, j) => d3.sum(rs, r => (high(r)[i] && high(r)[j] ? 1 : 0))));
const chords = d3.chord().padAngle(.08)(matrix), R = 108, g = svg.append('g').attr('transform', 'translate(260,150)');
g.selectAll('.rb').data(chords).join('path').attr('d', d3.ribbon().radius(R)).attr('fill', d => PAL[d.source.index]).attr('fill-opacity', .55).attr('stroke', d => PAL[d.source.index]);
g.selectAll('.gr').data(chords.groups).join('path').attr('d', d3.arc().innerRadius(R + 2).outerRadius(R + 12)).attr('fill', d => PAL[d.index]);
g.selectAll('text').data(chords.groups).join('text').attr('transform', d => { const a = (d.startAngle + d.endAngle) / 2 - Math.PI / 2; return 'translate(' + (R + 26) * Math.cos(a) + ',' + (R + 26) * Math.sin(a) + ')'; })
  .attr('text-anchor', 'middle').attr('fill', '#d9e1f5').attr('font-size', 10).text(d => NAMES[DIS[d.index]]);`,

  arc: `const { PAL } = D, top = D.top(18, r => r.pop), x = d3.scalePoint(top.map(r => r.name), [30, 490]), y = 200, links = [];
for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) if (D.corr(top[i].series.dengue, top[j].series.dengue) > .9) links.push([top[i], top[j]]);
svg.selectAll('path').data(links).join('path').attr('fill', 'none').attr('stroke', PAL[1]).attr('stroke-opacity', .5)
  .attr('d', ([a, b]) => { const r = Math.abs(x(b.name) - x(a.name)) / 2; return 'M' + x(a.name) + ',' + y + ' A' + r + ',' + r + ' 0 0 1 ' + x(b.name) + ',' + y; });
svg.selectAll('circle').data(top).join('circle').attr('cx', r => x(r.name)).attr('cy', y).attr('r', 4).attr('fill', PAL[0]);
svg.selectAll('text').data(top).join('text').attr('transform', r => 'translate(' + x(r.name) + ',' + (y + 12) + ') rotate(60)').attr('fill', '#9aa3b8').attr('font-size', 9).text(r => r.name.slice(0, 12));`,

  adjacency: `const { PAL } = D, top = D.top(30, r => r.pop), n = top.length, s = 8, ox = 150, oy = 18;
const cells = d3.cross(d3.range(n), d3.range(n)).map(([i, j]) => ({ i, j, r: D.corr(top[i].series.dengue, top[j].series.dengue) }));
const color = d3.scaleSequential(d3.interpolateRgb('#12324a', '#40d1f5')).domain([.6, 1]);   // link strength = correlation of weekly dengue curves
svg.selectAll('rect').data(cells).join('rect').attr('x', d => ox + d.j * s).attr('y', d => oy + d.i * s).attr('width', s - 1).attr('height', s - 1).attr('fill', d => color(d.r));
svg.selectAll('text').data(top).join('text').attr('x', ox - 4).attr('y', (r, i) => oy + i * s + 7).attr('text-anchor', 'end').attr('fill', '#9aa3b8').attr('font-size', 7).text(r => r.name.slice(0, 16));`,

  dendrogram: `const { PAL } = D, top = D.top(20, r => r.pop), series = top.map(r => r.series.dengue);
let clusters = top.map((r, i) => ({ name: r.name, members: [i] }));   // average-linkage clustering on 1 - correlation
const dist = (a, b) => d3.mean(a.members.flatMap(i => b.members.map(j => 1 - D.corr(series[i], series[j]))));
while (clusters.length > 1) {
  let best = [0, 1, Infinity];
  clusters.forEach((a, i) => clusters.forEach((b, j) => { if (j > i) { const d = dist(a, b); if (d < best[2]) best = [i, j, d]; } }));
  const [i, j] = best, a = clusters[i], b = clusters[j];
  clusters = clusters.filter((c, k) => k !== i && k !== j).concat({ children: [a, b], members: [...a.members, ...b.members] });
}
const root = d3.cluster().size([270, 380])(d3.hierarchy(clusters[0])), g = svg.append('g').attr('transform', 'translate(14,14)');
g.selectAll('path').data(root.links()).join('path').attr('fill', 'none').attr('stroke', PAL[1]).attr('stroke-opacity', .7)
  .attr('d', d3.linkHorizontal().x(d => d.y).y(d => d.x));
g.selectAll('text').data(root.leaves()).join('text').attr('x', d => d.y + 6).attr('y', d => d.x + 3).attr('fill', '#9aa3b8').attr('font-size', 9).text(d => d.data.name);`,
};
