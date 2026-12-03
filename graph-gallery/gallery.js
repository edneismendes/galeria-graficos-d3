import { t, esc } from '/blog/blog.js';
import { icon } from './icons.js';
const D3SRC = () => import('./d3charts.js');
import { prep, rows, weekly, weeks, CHARTS, SCAFFOLD, q, comp, TBL, PAL, DIS, DNAME, W, H, M, fmt, sum, short, wrap, txt, yAxis, niceMax, px, py, bar, legend, line, scatter } from './charts.js';

const MUTED = '#9aa3b8', GRID = 'rgba(255,255,255,.1)';
const CLASSES = ['<20k', '20–100k', '100–500k', '500k+'];
const cls = r => (r.pop < 2e4 ? 0 : r.pop < 1e5 ? 1 : r.pop < 5e5 ? 2 : 3);
const quant = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))]; };
const lx = Math.log10;

// ---------- extra drawers (real data, same SVG toolkit) ----------
const incs = () => rows.filter(r => r.pop > 0 && r.tot.dengue >= 0).map(r => r.inc);
const clipMax = () => quant(incs(), 0.95);
function kde(vals, lo, hi, n = 60) {
  const m = vals.length, mean = sum(vals) / m, sd = Math.sqrt(sum(vals.map(v => (v - mean) ** 2)) / m) || 1, h = 1.06 * sd * m ** -0.2 || 1;
  return Array.from({ length: n }, (_, i) => { const x = lo + (hi - lo) * i / (n - 1); return { x, y: sum(vals.map(v => Math.exp(-0.5 * ((x - v) / h) ** 2))) / (m * h * 2.5066) }; });
}
function histogram() {
  const hi = clipMax(), v = incs().filter(x => x <= hi), B = 20, counts = Array(B).fill(0); v.forEach(x => counts[Math.min(B - 1, Math.floor(x / hi * B))]++);
  const max = niceMax(Math.max(...counts)), bw = (W - M.l - M.r) / B;
  return wrap(yAxis(max) + counts.map((c, i) => `<rect x="${M.l + i * bw + 1}" y="${py(c, max)}" width="${bw - 2}" height="${H - M.b - py(c, max)}" fill="${PAL[0]}" />`).join('')
    + [0, .5, 1].map(f => txt(M.l + (W - M.l - M.r) * f, H - M.b + 14, fmt(hi * f))).join('') + txt(W / 2, H - 2, t('incidência por 100 mil (municípios)', 'incidence per 100k (municipalities)'), { size: 9 }));
}
function groupedbar() {
  const data = [0, 1, 2, 3].map(qi => DIS.map(d => sum(weekly[d].slice(qi * 13, qi * 13 + 13)))), max = niceMax(Math.max(...data.flat())), gw = (W - M.l - M.r) / 4;
  return wrap(yAxis(max) + data.map((row, i) => row.map((v, k) => { const w = (gw - 28) / 4, h = (H - M.t - M.b) * v / max; return `<rect x="${M.l + i * gw + 14 + k * w}" y="${H - M.b - h}" width="${w - 2}" height="${h}" fill="${PAL[k]}" />`; }).join('') + txt(M.l + i * gw + gw / 2, H - M.b + 14, 'Q' + (i + 1))).join('') + legend(DIS.map(d => DNAME[d])));
}
let RAW = [], GEO = null;
// ---------- the catalogue of chart types ----------
const find = id => CHARTS.find(c => c.id === id);
const BIN = (col) => `SELECT WIDTH_BUCKET(${col}, 0, 3000, 20) AS bucket, COUNT(*) AS municipalities`;
const L = {
  histogram: { demo: histogram, t: ['Histograma', 'Histogram'], d: ['Conta quantas observações caem em cada faixa de valores.', 'Counts how many observations fall in each value range.'], use: ['Uma variável numérica; veja a forma, o centro e os extremos. Teste larguras de faixa diferentes.', 'One numeric variable; see its shape, centre and extremes. Try different bin widths.'],
    ak: { sql: q('histograma_incidencia', `${BIN('incidence')}\nFROM (SELECT SUM(casos) / MAX(populacao) * 100000 AS incidence\n      FROM ${TBL} WHERE agravo = 'dengue' GROUP BY municipio)\nGROUP BY bucket ORDER BY bucket`), tsx: comp('BarChart', 'histograma_incidencia', ['xKey="bucket"', 'yKey="municipalities"', 'height={300}']) } },
  density: { d3: 1, t: ['Gráfico de densidade', 'Density plot'], d: ['Uma curva suave que estima a distribuição dos valores.', 'A smooth curve estimating how values are distributed.'], use: ['Mesma pergunta do histograma, sem depender das faixas. Cuidado com a largura de banda.', 'Same question as the histogram, without depending on bins. Mind the bandwidth.'] },
  boxplot: { d3: 1, t: ['Boxplot', 'Box plot'], d: ['Resume cada grupo em mediana, quartis e extremos.', 'Summarises each group as median, quartiles and extremes.'], use: ['Compare distribuições de vários grupos de uma vez. Esconde a forma: com poucos pontos, mostre-os por cima.', 'Compare the distributions of several groups at once. It hides the shape: with few points, overlay them.'] },
  violin: { d3: 1, t: ['Violino', 'Violin plot'], d: ['Um boxplot que também mostra a forma da distribuição.', 'A box plot that also shows the shape of the distribution.'], use: ['Grupos com muitos pontos e formas diferentes (duas corcovas, caudas longas).', 'Groups with many points and different shapes (two humps, long tails).'] },
  ridgeline: { d3: 1, t: ['Ridgeline', 'Ridgeline'], d: ['Densidades empilhadas com sobreposição, uma por grupo.', 'Overlapping stacked densities, one per group.'], use: ['Muitos grupos ordenáveis (faixas de população, meses). Ordene para contar uma história.', 'Many orderable groups (population bands, months). Sort them to tell a story.'] },
  scatter: { demo: scatter, ak: find('scatter'), t: ['Dispersão', 'Scatter plot'], d: ['Um ponto por observação, duas variáveis numéricas.', 'One point per observation, two numeric variables.'], use: ['Poucos a algumas centenas de pontos. Com muitos pontos, passe para densidade 2D.', 'A few to a few hundred points. With many points, move to a 2D density.'] },
  density2d: { d3: 1, t: ['Densidade 2D', '2D density'], d: ['Divide o plano em células e colore pela contagem.', 'Splits the plane into cells and colours by count.'], use: ['Milhares de pontos que se sobrepõem: o gráfico de dispersão vira uma mancha.', 'Thousands of overlapping points: the scatter plot becomes a blob.'] },
  marginal: { d3: 1, t: ['Dispersão com marginais', 'Scatter with marginals'], d: ['Dispersão com histogramas nas bordas.', 'Scatter plot with histograms on the edges.'], use: ['Relação entre duas variáveis e, ao mesmo tempo, a distribuição de cada uma.', 'The relationship between two variables and, at once, the distribution of each.'] },
  connected: { d3: 1, t: ['Dispersão conectada', 'Connected scatter'], d: ['Pontos ligados na ordem do tempo, duas variáveis por vez.', 'Points joined in time order, two variables at a time.'], use: ['Duas séries numéricas ordenadas: mostra o caminho que o par percorreu.', 'Two ordered numeric series: shows the path the pair travelled.'] },
  line: { demo: () => line([{ k: 'Dengue', v: weekly.dengue }]), ak: find('line'), t: ['Linha', 'Line chart'], d: ['Une os valores de uma série ordenada.', 'Joins the values of an ordered series.'], use: ['Tendência no tempo. Várias linhas funcionam até cerca de cinco séries.', 'Trend over time. Multiple lines work up to about five series.'] },
  multi: { demo: () => line(DIS.map(d => ({ k: DNAME[d], v: weekly[d] }))), ak: find('multi'), t: ['Linhas múltiplas', 'Multi-line chart'], d: ['Várias séries no mesmo eixo.', 'Several series on the same axis.'], use: ['Compare poucas séries na mesma escala; muitas viram um emaranhado.', 'Compare a few series on one scale; many turn into spaghetti.'] },
  smallmult: { d3: 1, t: ['Pequenos múltiplos', 'Small multiples'], d: ['Um gráfico pequeno por série, com a mesma estrutura.', 'One small chart per series, with the same structure.'], use: ['Muitas séries: separe em vez de empilhar. Mantenha as escalas comparáveis.', 'Many series: split instead of stacking. Keep scales comparable.'] },
  area: { demo: () => line([{ k: 'Dengue', v: weekly.dengue }], { area: true }), ak: find('area'), t: ['Área', 'Area chart'], d: ['Uma linha com a área abaixo preenchida.', 'A line with the area underneath filled.'], use: ['Dá peso ao volume. Prefira a linha se o foco for comparar valores.', 'Gives weight to volume. Prefer a line if the goal is to compare values.'] },
  stacked: { demo: () => line(DIS.map(d => ({ k: DNAME[d], v: weekly[d] })), { area: true, stacked: true }), ak: find('areas'), t: ['Área empilhada', 'Stacked area'], d: ['Áreas somadas: o total e a parte de cada grupo.', 'Summed areas: the total and each group share.'], use: ['O total importa tanto quanto a composição. Só a série de baixo é fácil de ler.', 'The total matters as much as the composition. Only the bottom series is easy to read.'] },
  stream: { d3: 1, t: ['Streamgraph', 'Streamgraph'], d: ['Área empilhada com a base centralizada.', 'A stacked area with a centred baseline.'], use: ['Muitos grupos ao longo do tempo, quando a forma geral importa mais que o valor exato.', 'Many groups over time, when the overall shape matters more than exact values.'] },
  bubble: { d3: 1, t: ['Bolhas', 'Bubble plot'], d: ['Uma dispersão em que o tamanho do ponto carrega a terceira variável.', 'A scatter plot where point size carries the third variable.'], use: ['Três variáveis numéricas. Dimensione pela área, não pelo raio.', 'Three numeric variables. Size by area, not by radius.'] },
  scatter3d: { d3: 1, t: ['Dispersão 3D ou superfície', '3D scatter or surface'], d: ['Três eixos numéricos em perspectiva.', 'Three numeric axes in perspective.'], use: ['Raramente a melhor opção: a perspectiva distorce. Prefira bolhas ou cores.', 'Rarely the best choice: perspective distorts. Prefer bubbles or colour.'] },
  heatmap: { demo: () => CHARTS.find(c => c.id === 'heat').draw(), ak: find('heat'), t: ['Mapa de calor', 'Heatmap'], d: ['Uma matriz em que a cor codifica o valor.', 'A matrix in which colour encodes the value.'], use: ['Várias variáveis numéricas por muitas linhas; ordene linhas e colunas por similaridade.', 'Several numeric variables across many rows; order rows and columns by similarity.'] },
  dendrogram: { d3: 1, t: ['Dendrograma', 'Dendrogram'], d: ['Uma árvore que agrupa observações por semelhança.', 'A tree that groups observations by similarity.'], use: ['Descobrir grupos naturais; costuma acompanhar um mapa de calor.', 'Finding natural groups; it often accompanies a heatmap.'] },
  pca: { d3: 1, t: ['PCA', 'PCA'], d: ['Resume várias variáveis em dois eixos que preservam a maior variação.', 'Summarises several variables into two axes keeping the most variation.'], use: ['Muitas variáveis numéricas: veja se as observações se separam em grupos.', 'Many numeric variables: see whether the observations separate into groups.'] },
  correlogram: { d3: 1, t: ['Correlograma', 'Correlogram'], d: ['Uma matriz com a correlação de cada par de variáveis.', 'A matrix with the correlation of every pair of variables.'], use: ['Descobrir quais variáveis caminham juntas antes de modelar.', 'Finding which variables move together before modelling.'] },
  bar: { demo: () => CHARTS.find(c => c.id === 'bar').draw(), ak: find('bar'), t: ['Barras', 'Bar chart'], d: ['Uma barra por categoria; o comprimento é o valor.', 'One bar per category; length is the value.'], use: ['A escolha padrão para comparar categorias. Ordene por valor e comece o eixo em zero.', 'The default for comparing categories. Sort by value and start the axis at zero.'] },
  lollipop: { d3: 1, t: ['Pirulito', 'Lollipop'], d: ['Barras reduzidas a uma haste e um ponto.', 'Bars reduced to a stem and a dot.'], use: ['Muitas categorias: menos tinta que barras, mesma leitura.', 'Many categories: less ink than bars, same reading.'] },
  groupedbar: { demo: groupedbar, t: ['Barras agrupadas', 'Grouped bars'], d: ['Barras lado a lado por subgrupo.', 'Bars side by side per subgroup.'], use: ['Comparar subgrupos dentro de cada categoria.', 'Comparing subgroups within each category.'],
    ak: { sql: find('stack').sql, tsx: comp('BarChart', 'casos_por_trimestre', ['xKey="quarter"', 'yKey={["dengue", "chikungunya", "zika", "leptospirosis"]}', 'showLegend', 'colorPalette="categorical"']) } },
  stackedbar: { demo: () => CHARTS.find(c => c.id === 'stack').draw(), ak: find('stack'), t: ['Barras empilhadas', 'Stacked bars'], d: ['Subgrupos somados em cada barra.', 'Subgroups summed within each bar.'], use: ['O total e a composição importam; só o primeiro subgrupo é fácil de comparar.', 'The total and the composition matter; only the first subgroup is easy to compare.'] },
  pie: { demo: () => CHARTS.find(c => c.id === 'pie').draw(), ak: find('pie'), t: ['Pizza', 'Pie chart'], d: ['Fatias proporcionais ao valor.', 'Slices proportional to value.'], use: ['Poucas fatias e diferenças grandes. Para comparar com precisão, use barras.', 'A few slices and large differences. For precise comparison, use bars.'] },
  donut: { demo: () => CHARTS.find(c => c.id === 'donut').draw(), ak: find('donut'), t: ['Rosca', 'Donut'], d: ['Uma pizza com o centro vazado.', 'A pie with the centre cut out.'], use: ['Mesmo uso da pizza; o centro pode guardar o total.', 'Same use as the pie; the centre can hold the total.'] },
  treemap: { d3: 1, t: ['Treemap', 'Treemap'], d: ['Retângulos aninhados com área proporcional ao valor.', 'Nested rectangles with area proportional to value.'], use: ['Muitas categorias, até com hierarquia. Boa para participação no todo.', 'Many categories, even hierarchical. Good for share of the whole.'] },
  waffle: { d3: 1, t: ['Waffle', 'Waffle chart'], d: ['Uma grade de 100 quadrados, cada um vale 1%.', 'A grid of 100 squares, each worth 1%.'], use: ['Comunicar proporções ao público geral de forma concreta.', 'Communicating proportions to a general audience in a concrete way.'] },
  table: { demo: () => CHARTS.find(c => c.id === 'table').draw(), ak: find('table'), t: ['Tabela', 'Data table'], d: ['Linhas e colunas com filtro e ordenação.', 'Rows and columns with filtering and sorting.'], use: ['Quando o número exato importa mais que a forma.', 'When the exact number matters more than the shape.'] },
  radar: { demo: () => CHARTS.find(c => c.id === 'radar').draw(), ak: find('radar'), t: ['Radar', 'Radar chart'], d: ['Uma variável por eixo, ligadas em polígono.', 'One variable per axis, joined into a polygon.'], use: ['Perfis de poucos itens em poucas dimensões na mesma escala. Cuidado: a ordem dos eixos muda a forma.', 'Profiles of a few items across few dimensions on one scale. Careful: axis order changes the shape.'] },
  sankey: { d3: 1, t: ['Sankey', 'Sankey'], d: ['Fluxos entre categorias, com largura proporcional.', 'Flows between categories, with proportional width.'], use: ['Mostrar como uma quantidade se divide em etapas ou categorias.', 'Showing how a quantity splits across stages or categories.'] },
  choropleth: { d3: 1, t: ['Coroplético', 'Choropleth'], d: ['Regiões coloridas pelo valor.', 'Regions coloured by value.'], use: ['Taxas e proporções por região (nunca contagens brutas). A imagem é o coroplético gerado em Python no blog.', 'Rates and proportions per region (never raw counts). The image is the choropleth rendered in Python in the blog.'] },
  cartogram: { d3: 1, t: ['Cartograma', 'Cartogram'], d: ['Regiões distorcidas ou trocadas por blocos de mesmo tamanho.', 'Regions distorted or replaced by equal-sized blocks.'], use: ['Quando a área real engana (cidades pequenas e populosas).', 'When real area misleads (small, populous cities).'] },
  bubblemap: { d3: 1, t: ['Mapa de bolhas', 'Bubble map'], d: ['Círculos sobre coordenadas, com tamanho proporcional.', 'Circles over coordinates, sized by value.'], use: ['Contagens por local. Cada ponto é um município de São Paulo.', 'Counts per location. Each point is a São Paulo municipality.'] },
  hexmap: { d3: 1, t: ['Mapa de hexágonos', 'Hexbin map'], d: ['Grade regular de células com a soma ou a contagem.', 'A regular grid of cells with the sum or count.'], use: ['Muitos pontos: tira a sobreposição e a distorção de área do coroplético.', 'Many points: removes the overlap and the area distortion of the choropleth.'] },
  connmap: { d3: 1, t: ['Mapa de conexões', 'Connection map'], d: ['Linhas ou arcos ligando origens e destinos.', 'Lines or arcs linking origins and destinations.'], use: ['Fluxos de pessoas ou mercadorias entre lugares.', 'Flows of people or goods between places.'] },
  network: { d3: 1, t: ['Diagrama de rede', 'Network diagram'], d: ['Nós e arestas: quem se liga a quem.', 'Nodes and edges: who connects to whom.'], use: ['Poucas centenas de nós; com mais, use matriz de adjacência.', 'A few hundred nodes; with more, use an adjacency matrix.'] },
  chord: { d3: 1, t: ['Diagrama de cordas', 'Chord diagram'], d: ['Grupos num círculo, ligados por faixas proporcionais.', 'Groups on a circle, linked by proportional ribbons.'], use: ['Fluxos entre poucos grupos (até uns 12).', 'Flows between a few groups (up to about 12).'] },
  arc: { d3: 1, t: ['Diagrama de arcos', 'Arc diagram'], d: ['Nós numa linha, arestas como arcos.', 'Nodes on a line, edges as arcs.'], use: ['Redes com uma ordem natural (tempo, posição).', 'Networks with a natural order (time, position).'] },
  adjacency: { d3: 1, t: ['Matriz de adjacência', 'Adjacency matrix'], d: ['Linhas e colunas são nós; a célula marca a conexão.', 'Rows and columns are nodes; the cell marks the link.'], use: ['Redes densas, onde o diagrama de nós vira um novelo.', 'Dense networks, where the node diagram becomes a hairball.'] },
};
Object.entries(L).forEach(([id, v]) => { v.id = id; });

// ---------- the decision tree ----------
const leaves = ids => ({ leaves: ids });
const TYPES = {
  numeric: { t: ['Numérico', 'Numeric'], tree: { q: ['Quantas variáveis numéricas você tem?', 'How many numeric variables do you have?'], o: [
    { l: ['Uma', 'One'], to: leaves(['histogram', 'density']) },
    { l: ['Duas', 'Two'], to: { q: ['Os valores têm uma ordem (como o tempo)?', 'Are the values ordered (like time)?'], o: [
      { l: ['Não, sem ordem', 'No, not ordered'], to: { q: ['Quantos pontos?', 'How many points?'], o: [{ l: ['Poucos', 'Few'], to: leaves(['scatter']) }, { l: ['Muitos', 'Many'], to: leaves(['density2d', 'marginal', 'hexmap']) }] } },
      { l: ['Sim, ordenados', 'Yes, ordered'], to: leaves(['connected', 'line', 'area']) }] } },
    { l: ['Três', 'Three'], to: { q: ['Os valores têm uma ordem?', 'Are the values ordered?'], o: [{ l: ['Não', 'No'], to: leaves(['bubble', 'scatter3d']) }, { l: ['Sim', 'Yes'], to: leaves(['connected', 'area', 'line']) }] } },
    { l: ['Várias', 'Several'], to: { q: ['Os valores têm uma ordem?', 'Are the values ordered?'], o: [{ l: ['Não', 'No'], to: leaves(['heatmap', 'dendrogram', 'pca', 'correlogram']) }, { l: ['Sim', 'Yes'], to: leaves(['multi', 'smallmult', 'stream', 'stacked']) }] } }] } },
  categoric: { t: ['Categórico', 'Categoric'], tree: { q: ['Quantas variáveis categóricas?', 'How many categorical variables?'], o: [
    { l: ['Uma', 'One'], to: leaves(['bar', 'lollipop', 'pie', 'donut', 'treemap', 'waffle', 'table']) },
    { l: ['Duas ou mais', 'Two or more'], to: leaves(['groupedbar', 'stackedbar', 'sankey', 'heatmap']) }] } },
  numcat: { t: ['Num e Cat', 'Num & Cat'], tree: { q: ['Quantos valores numéricos por grupo?', 'How many numeric values per group?'], o: [
    { l: ['Uma coluna numérica por grupo', 'One numeric column per group'], to: { q: ['Quantas observações por grupo?', 'How many observations per group?'], o: [
      { l: ['Uma (um valor resumo)', 'One (a summary value)'], to: leaves(['bar', 'lollipop', 'treemap']) },
      { l: ['Muitas (a distribuição)', 'Many (the distribution)'], to: leaves(['boxplot', 'violin', 'ridgeline', 'density']) }] } },
    { l: ['Várias colunas numéricas', 'Several numeric columns'], to: { q: ['Os valores têm uma ordem?', 'Are the values ordered?'], o: [
      { l: ['Não', 'No'], to: leaves(['groupedbar', 'stackedbar', 'radar', 'heatmap']) },
      { l: ['Sim (por exemplo, tempo)', 'Yes (for example, time)'], to: leaves(['multi', 'stacked', 'stream', 'smallmult']) }] } }] } },
  maps: { t: ['Mapas', 'Maps'], tree: { q: ['O que você quer mostrar no mapa?', 'What do you want to show on the map?'], o: [
    { l: ['Um valor por região', 'A value per region'], to: leaves(['choropleth', 'cartogram']) },
    { l: ['Um valor por ponto', 'A value per point'], to: { q: ['Quantos pontos?', 'How many points?'], o: [{ l: ['Poucos', 'Few'], to: leaves(['bubblemap']) }, { l: ['Muitos', 'Many'], to: leaves(['hexmap', 'bubblemap']) }] } },
    { l: ['Conexões entre lugares', 'Connections between places'], to: leaves(['connmap']) }] } },
  time: { t: ['Séries temporais', 'Time series'], tree: { q: ['Quantas séries?', 'How many series?'], o: [
    { l: ['Uma', 'One'], to: leaves(['line', 'area']) },
    { l: ['Várias', 'Several'], to: { q: ['O que importa mais?', 'What matters most?'], o: [
      { l: ['Comparar cada série', 'Comparing each series'], to: leaves(['multi', 'smallmult']) },
      { l: ['O total e a composição', 'The total and the composition'], to: leaves(['stacked', 'stream']) },
      { l: ['Padrões em muitas séries', 'Patterns across many series'], to: leaves(['heatmap', 'ridgeline']) }] } },
    { l: ['Duas variáveis que se movem juntas', 'Two variables moving together'], to: leaves(['connected']) }] } },
  network: { t: ['Rede', 'Network'], tree: { q: ['O que descreve a sua rede?', 'What describes your network?'], o: [
    { l: ['Conexões entre indivíduos', 'Connections between individuals'], to: leaves(['network', 'arc', 'adjacency']) },
    { l: ['Fluxos entre grupos', 'Flows between groups'], to: leaves(['chord', 'sankey']) },
    { l: ['Hierarquia', 'Hierarchy'], to: leaves(['dendrogram', 'treemap']) }] } },
};
const UI = { pick: ['Que tipo de dado você tem?', 'What kind of data do you have?'], hint: ['Escolha o tipo principal nos botões abaixo. A árvore de decisão leva você às possibilidades de gráfico.', 'Pick the main type with the buttons below. The decision tree then guides you to your chart possibilities.'],
  all: ['Todos os gráficos', 'All charts'], restart: ['Recomeçar', 'Start over'], back: ['Voltar', 'Back'], res: ['Gráficos possíveis', 'Chart possibilities'], close: ['Fechar', 'Close'],
  live: ['Dados reais de agravos em São Paulo.', 'Real São Paulo disease data.'], d3live: ['Desenhado agora com D3, com o código abaixo.', 'Drawn right now with D3, using the code below.'], d3code: ['Código D3 (JavaScript)', 'D3 code (JavaScript)'], d3help: ['Funções auxiliares', 'Helper functions'], d3react: ['Dentro de um app React do Databricks', 'Inside a Databricks React app'],
  noak: ['O AppKit não tem um componente nativo para este gráfico, então ele é feito com D3 (d3js.org) dentro de um componente React.', 'AppKit has no native component for this chart, so it is built with D3 (d3js.org) inside a React component.'],
  sql: ['Consulta SQL', 'SQL query'], cmp: ['Componente React (AppKit)', 'React component (AppKit)'], zero: ['Do zero ao app', 'From zero to app'],
  when: ['Quando usar', 'When to use'], note: ['A figura é um desenho em SVG com os dados reais; o componente do AppKit (baseado em ECharts) busca o resultado da consulta sozinho.', 'The figure is an SVG drawing with the real data; the AppKit component (ECharts-based) fetches the query result by itself.'] };
const u = k => t(...UI[k]);

// D3 charts: the code shown in the dialog is the very text executed here (new Function), so figure and code can never drift apart.
async function runD3(id, host) {
  const [d3, sk, hb, src] = await Promise.all([import('d3'), import('d3-sankey'), import('d3-hexbin'), D3SRC()]);
  if (['choropleth', 'cartogram', 'bubblemap', 'hexmap', 'connmap'].includes(id) && !GEO) {
    GEO = await (await fetch('/data/geo/municipios_sp.geojson')).json();
    // this file winds its rings the planar (GeoJSON) way; D3 geometry is spherical and reads them the other way round, so reverse each ring
    GEO.features.forEach(f => { const g = f.geometry; (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).forEach(poly => poly.forEach(r => r.reverse())); });
  }
  const ll = new Map(RAW.map(m => [m.name, m]));
  const D = { rows: rows.map(r => { const m = ll.get(r.name) || {}; return { ...r, code: String(m.code || ''), lat: m.lat, lon: m.lon }; }), weekly, weeks, DIS, NAMES: DNAME, PAL, CLASSES, cls, clip: clipMax(), geo: GEO };
  const svg = d3.select(host).append('svg').attr('viewBox', '0 0 520 300').attr('role', 'img').style('width', '100%').style('height', 'auto').style('display', 'block');
  new Function('d3', 'svg', 'D', 'sankey', 'sankeyLinkHorizontal', 'hexbin', src.HELPERS + '\n' + src.D3[id])(d3, svg, D, sk.sankey, sk.sankeyLinkHorizontal, hb.hexbin);
}
const REACT = `import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { useAnalyticsQuery } from '@databricks/appkit-ui/react';

// AppKit has no native component for this chart, so draw it with D3 inside a normal React component.
// Run: <pm> add d3   (and d3-sankey / d3-hexbin for the Sankey and hexbin types)
export function D3Chart() {
  const ref = useRef<SVGSVGElement>(null);
  const { data } = useAnalyticsQuery('dados_municipios', {});   // config/queries/dados_municipios.sql

  useEffect(() => {
    if (!data || !ref.current) return;
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();
    // paste the chart code below here; build D.rows from \`data\` (one object per municipality)
  }, [data]);

  return <svg ref={ref} viewBox="0 0 520 300" className="w-full" role="img" />;
}`;


async function init() {
  const root = document.getElementById('gal');
  try { RAW = await (await fetch('/data/sinan_sp.json')).json(); prep(RAW); } catch { root.textContent = 'Could not load the data.'; return; }
  const S = { type: null, path: [] };
  root.innerHTML = `<h2 class="dtq" id="dtq"></h2><p class="dth" id="dth"></p><div class="dtmenu" id="dtmenu"></div><div id="dtflow"></div>
    <dialog id="gdlg"><div class="in"><button class="btn x" id="gdx"></button><div id="gbody"></div></div></dialog>`;
  const $ = id => document.getElementById(id);
  const nodeAt = () => { let n = TYPES[S.type].tree; for (const i of S.path) n = n.o[i].to; return n; };
  const card = id => { const c = L[id]; return `<article class="gcard"><button class="gopen" data-id="${id}"><div class="gico">${icon(id, 64)}</div></button><div class="ginfo"><h4>${esc(t(...c.t))}</h4><p>${esc(t(...c.d))}</p></div></article>`; };

  function render() {
    $('dtq').textContent = u('pick'); $('dth').textContent = u('hint'); $('gdx').textContent = u('close');
    $('dtmenu').innerHTML = Object.entries(TYPES).map(([k, v]) => `<button class="dtbtn" data-type="${k}" aria-pressed="${S.type === k}">${icon(k, 40)}<span>${esc(t(...v.t))}</span></button>`).join('')
      + `<button class="dtbtn" data-type="__all" aria-pressed="${S.type === '__all'}">${icon('all', 40)}<span>${esc(u('all'))}</span></button>`;
    const f = $('dtflow');
    if (!S.type) { f.innerHTML = ''; return; }
    if (S.type === '__all') { f.innerHTML = `<div class="ggrid">${Object.keys(L).map(card).join('')}</div>`; return; }
    const tp = TYPES[S.type]; let n = tp.tree, crumbs = [t(...tp.t)];
    for (const i of S.path) { crumbs.push(t(...n.o[i].l)); n = n.o[i].to; }
    const head = `<div class="crumbs">${crumbs.map(esc).join(' <i>›</i> ')}${S.path.length ? ` <button class="lk" data-act="back">← ${esc(u('back'))}</button>` : ''} <button class="lk" data-act="restart">${esc(u('restart'))}</button></div>`;
    f.innerHTML = head + (n.leaves ? `<h3 class="dtres">${esc(u('res'))}</h3><div class="ggrid">${n.leaves.map(card).join('')}</div>`
      : `<div class="dtq2"><h3>${esc(t(...n.q))}</h3><div class="dtopts">${n.o.map((o, i) => `<button class="dtopt" data-o="${i}">${esc(t(...o.l))}</button>`).join('')}</div></div>`);
  }
  async function open(id) {
    const c = L[id], ak = c.ak;
    const code = c.d3 ? (await D3SRC().then(m => m.D3[id])) : '';
    const helpers = c.d3 ? (await D3SRC()).HELPERS : '';
    $('gbody').innerHTML = `<div class="dhead">${icon(id, 64)}<div><h3 style="margin:0">${esc(t(...c.t))}</h3><p class="meta" style="margin:0">${esc(t(...c.d))}</p></div></div>
      <p><b>${esc(u('when'))}:</b> ${esc(t(...c.use))}</p>
      ${c.demo ? `<div class="gbig">${c.demo()}</div><p class="meta">${esc(u('live'))}</p>` : c.d3 ? `<div class="gbig" id="d3host"></div><p class="meta">${esc(u('live'))} ${esc(u('d3live'))}</p>` : ''}
      ${ak ? `<h3>1 · ${esc(u('sql'))}</h3><pre><code>${esc(ak.sql)}</code></pre><h3>2 · ${esc(u('cmp'))}</h3><pre><code>${esc(ak.tsx)}</code></pre><h3>3 · ${esc(u('zero'))}</h3><pre><code>${esc(SCAFFOLD)}</code></pre><p class="meta">${esc(u('note'))}</p>`
        : `<p class="note"><span>${esc(u('noak'))}</span></p><h3>1 · ${esc(u('d3code'))}</h3><pre><code>${esc(code)}</code></pre><h3>2 · ${esc(u('d3help'))}</h3><pre><code>${esc(helpers)}</code></pre><h3>3 · ${esc(u('d3react'))}</h3><pre><code>${esc(REACT)}</code></pre>`}`;
    $('gdlg').showModal();
    if (c.d3) { try { await runD3(id, $('d3host')); } catch (e) { $('d3host').textContent = 'D3: ' + e.message; console.error(e); } }
  }
  root.addEventListener('click', e => {
    const ty = e.target.closest('[data-type]'); if (ty) { S.type = S.type === ty.dataset.type ? null : ty.dataset.type; S.path = []; render(); return; }
    const op = e.target.closest('[data-o]'); if (op) { S.path.push(+op.dataset.o); render(); return; }
    const ac = e.target.closest('[data-act]'); if (ac) { if (ac.dataset.act === 'back') S.path.pop(); else { S.path = []; S.type = null; } render(); return; }
    const id = e.target.closest('[data-id]'); if (id) open(id.dataset.id);
  });
  $('gdx').addEventListener('click', () => $('gdlg').close());
  $('gdlg').addEventListener('click', e => { if (e.target === $('gdlg')) $('gdlg').close(); });
  document.addEventListener('blanglang', render);
  render();
}
init();
