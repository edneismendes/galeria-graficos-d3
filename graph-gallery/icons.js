// Original icon set: one 56x56 glyph per chart type and per data type.
// Strokes use currentColor; filled shapes use the "a" (accent) and "b" (second accent) classes defined in gallery.css.
const P = {
  // ----- data types -----
  numeric: '<text x="28" y="35" class="a" text-anchor="middle" font-size="20" font-weight="800" stroke="none">123</text><path d="M10 42h36"/>',
  categoric: '<rect class="a" x="9" y="12" width="17" height="12" rx="3"/><rect x="30" y="12" width="17" height="12" rx="3"/><rect x="9" y="32" width="17" height="12" rx="3"/><rect class="b" x="30" y="32" width="17" height="12" rx="3"/>',
  numcat: '<rect class="a" x="8" y="26" width="9" height="18"/><rect class="b" x="21" y="14" width="9" height="30"/><rect class="a" x="34" y="20" width="9" height="24"/><path d="M6 46h44M8 10h14M8 14h9"/>',
  maps: '<path d="M28 48C18 36 14 30 14 24a14 14 0 0 1 28 0c0 6-4 12-14 24z"/><circle class="a" cx="28" cy="24" r="5"/>',
  time: '<circle cx="28" cy="28" r="18"/><path d="M28 16v12l8 5"/><circle class="a" cx="28" cy="28" r="2.5"/>',
  network: '<path d="M14 16 28 30 44 14M28 30 16 44M28 30 42 44"/><circle class="a" cx="14" cy="16" r="5"/><circle class="b" cx="44" cy="14" r="5"/><circle class="a" cx="28" cy="30" r="6"/><circle cx="16" cy="44" r="5"/><circle class="b" cx="42" cy="44" r="5"/>',
  all: '<rect class="a" x="8" y="8" width="17" height="17" rx="4"/><rect x="31" y="8" width="17" height="17" rx="4"/><rect x="8" y="31" width="17" height="17" rx="4"/><rect class="b" x="31" y="31" width="17" height="17" rx="4"/>',
  // ----- distributions -----
  histogram: '<rect class="a" x="8" y="30" width="8" height="16"/><rect class="a" x="17" y="18" width="8" height="28"/><rect class="a" x="26" y="8" width="8" height="38"/><rect class="a" x="35" y="22" width="8" height="24"/><rect class="a" x="44" y="36" width="5" height="10"/><path d="M6 46h44"/>',
  density: '<path class="a" d="M6 46C14 46 16 14 28 14s14 32 22 32z"/><path d="M6 46C14 46 16 14 28 14s14 32 22 32"/>',
  boxplot: '<rect class="a" x="16" y="18" width="24" height="18" rx="2"/><path d="M16 27h24M28 8v10M28 36v12M22 8h12M22 48h12"/>',
  violin: '<path class="a" d="M28 6c9 0 12 8 12 14 0 8-6 10-6 16s4 10-6 14c-10-4-6-8-6-14s-6-8-6-16c0-6 3-14 12-14z"/><path d="M28 14v28"/>',
  ridgeline: '<path class="b" d="M6 22c8 0 8-10 16-10s8 10 14 10 8-4 14-4v6H6z"/><path class="a" d="M6 36c10 0 8-12 18-12s8 12 14 12 6-4 12-4v6H6z"/><path d="M6 48c8 0 10-10 20-10s8 10 14 10"/>',
  // ----- relationships -----
  scatter: '<circle class="a" cx="12" cy="40" r="3"/><circle class="a" cx="20" cy="32" r="3"/><circle class="a" cx="26" cy="36" r="3"/><circle class="a" cx="34" cy="24" r="3"/><circle class="a" cx="40" cy="28" r="3"/><circle class="a" cx="46" cy="14" r="3"/><path d="M6 8v40h44"/>',
  density2d: '<path d="M6 8v40h44"/><ellipse class="b" cx="30" cy="28" rx="16" ry="11" transform="rotate(-25 30 28)"/><ellipse class="a" cx="30" cy="28" rx="9" ry="5" transform="rotate(-25 30 28)"/>',
  marginal: '<path d="M6 18v30h30"/><circle class="a" cx="14" cy="40" r="2.5"/><circle class="a" cx="20" cy="33" r="2.5"/><circle class="a" cx="27" cy="28" r="2.5"/><circle class="a" cx="30" cy="38" r="2.5"/><path class="b" d="M8 14h28v-4H8zM40 20h4v28h-4z"/>',
  connected: '<path d="M8 40 18 28l9 6 10-16 11 6"/><circle class="a" cx="8" cy="40" r="3.5"/><circle class="a" cx="18" cy="28" r="3.5"/><circle class="a" cx="27" cy="34" r="3.5"/><circle class="a" cx="37" cy="18" r="3.5"/><circle class="a" cx="48" cy="24" r="3.5"/>',
  bubble: '<circle class="a" cx="18" cy="34" r="9"/><circle class="b" cx="36" cy="22" r="12"/><circle class="a" cx="44" cy="42" r="5"/><path d="M6 8v40h44"/>',
  scatter3d: '<path d="M10 40 28 48 46 40M10 40V16l18-8 18 8v24M28 28v20M10 16l18 12 18-12"/><circle class="a" cx="22" cy="26" r="3"/><circle class="b" cx="34" cy="22" r="3"/><circle class="a" cx="30" cy="36" r="3"/>',
  // ----- several variables -----
  heatmap: '<rect class="a" x="8" y="8" width="12" height="12"/><rect x="22" y="8" width="12" height="12"/><rect class="b" x="36" y="8" width="12" height="12"/><rect x="8" y="22" width="12" height="12"/><rect class="b" x="22" y="22" width="12" height="12"/><rect class="a" x="36" y="22" width="12" height="12"/><rect class="b" x="8" y="36" width="12" height="12"/><rect class="a" x="22" y="36" width="12" height="12"/><rect x="36" y="36" width="12" height="12"/>',
  dendrogram: '<path d="M8 12h20M8 24h20M28 12v12M28 18h12M8 38h14M8 48h14M22 38v10M22 43h18M40 18v25M40 30h10"/><circle class="a" cx="8" cy="12" r="2.5"/><circle class="a" cx="8" cy="24" r="2.5"/><circle class="b" cx="8" cy="38" r="2.5"/><circle class="b" cx="8" cy="48" r="2.5"/>',
  pca: '<path d="M8 46 48 10M14 20l22 26" stroke-dasharray="3 3"/><circle class="a" cx="16" cy="38" r="3"/><circle class="a" cx="24" cy="31" r="3"/><circle class="b" cx="33" cy="24" r="3"/><circle class="b" cx="40" cy="16" r="3"/><circle class="a" cx="30" cy="36" r="3"/>',
  correlogram: '<circle class="a" cx="14" cy="14" r="6"/><circle cx="28" cy="14" r="3"/><circle class="b" cx="42" cy="14" r="5"/><circle cx="14" cy="28" r="3"/><circle class="a" cx="28" cy="28" r="6"/><circle cx="42" cy="28" r="2"/><circle class="b" cx="14" cy="42" r="5"/><circle cx="28" cy="42" r="2"/><circle class="a" cx="42" cy="42" r="6"/>',
  // ----- time -----
  line: '<path d="M6 40 16 26l9 8 12-18 13 8"/><path d="M6 8v40h44"/><circle class="a" cx="37" cy="16" r="3"/>',
  area: '<path class="a" d="M6 46V34l10-10 9 8 12-16 13 8v22z"/><path d="M6 34 16 24l9 8 12-16 13 8"/>',
  stacked: '<path class="b" d="M6 46V30l12-6 12 8 20-10v24z"/><path class="a" d="M6 46V38l12-4 12 6 20-8v14z"/>',
  stream: '<path class="b" d="M6 28c8-10 14-14 22-12s14 6 22 0v10c-8 8-14 6-22 6s-14 4-22 8z"/><path class="a" d="M6 30c8-4 14-6 22-4s14 2 22-2v4c-8 6-14 6-22 6s-14 2-22 4z"/>',
  smallmult: '<path d="M8 20l6-6 5 4 7-8M32 20l6-2 4 2 6-6M8 44l6-4 5 2 7-6M32 44l5-8 5 4 6-4"/><path d="M6 24h22M30 24h20M6 48h22M30 48h20" stroke-dasharray="2 3"/>',
  // ----- categories -----
  bar: '<rect class="a" x="8" y="22" width="9" height="24"/><rect class="a" x="23" y="10" width="9" height="36"/><rect class="a" x="38" y="30" width="9" height="16"/><path d="M6 46h44"/>',
  lollipop: '<path d="M14 46V20M28 46V12M42 46V30"/><circle class="a" cx="14" cy="18" r="5"/><circle class="a" cx="28" cy="10" r="5"/><circle class="a" cx="42" cy="28" r="5"/><path d="M6 48h44"/>',
  groupedbar: '<rect class="a" x="8" y="24" width="7" height="22"/><rect class="b" x="16" y="14" width="7" height="32"/><rect class="a" x="30" y="30" width="7" height="16"/><rect class="b" x="38" y="20" width="7" height="26"/><path d="M6 46h44"/>',
  stackedbar: '<rect class="a" x="10" y="30" width="12" height="16"/><rect class="b" x="10" y="14" width="12" height="16"/><rect class="a" x="32" y="22" width="12" height="24"/><rect class="b" x="32" y="12" width="12" height="10"/><path d="M6 46h44"/>',
  pie: '<circle cx="28" cy="28" r="19"/><path class="a" d="M28 28V9a19 19 0 0 1 17 27z"/><path d="M28 28 45 36"/>',
  donut: '<circle cx="28" cy="28" r="19"/><circle cx="28" cy="28" r="8"/><path class="a" d="M28 9a19 19 0 0 1 16 9l-10 7a8 8 0 0 0-6-7z"/>',
  treemap: '<rect class="a" x="8" y="8" width="24" height="40" rx="2"/><rect class="b" x="34" y="8" width="14" height="22" rx="2"/><rect x="34" y="32" width="14" height="16" rx="2"/>',
  waffle: '<rect class="a" x="8" y="8" width="10" height="10"/><rect class="a" x="20" y="8" width="10" height="10"/><rect class="a" x="32" y="8" width="10" height="10"/><rect class="a" x="8" y="20" width="10" height="10"/><rect class="a" x="20" y="20" width="10" height="10"/><rect class="b" x="32" y="20" width="10" height="10"/><rect class="b" x="8" y="32" width="10" height="10"/><rect x="20" y="32" width="10" height="10"/><rect x="32" y="32" width="10" height="10"/>',
  table: '<rect x="8" y="10" width="40" height="36" rx="4"/><path d="M8 20h40M8 30h40M8 40h40M24 10v36"/><rect class="a" x="9" y="11" width="38" height="8" rx="2"/>',
  radar: '<polygon points="28,8 47,22 40,45 16,45 9,22"/><polygon class="a" points="28,16 40,24 36,38 20,40 15,24"/>',
  sankey: '<path class="a" d="M8 10h6c14 0 14 10 28 10h6v8h-6C28 28 28 18 14 18H8z"/><path class="b" d="M8 28h6c14 0 14 14 28 14h6v6h-6C28 48 28 34 14 34H8z"/>',
  // ----- maps -----
  choropleth: '<path class="a" d="M10 14 24 8l8 6 14-2-2 16-10 4 2 12-14-4-8 4z"/><path d="M24 8l-2 18 12 6M10 14l12 12M32 14 34 32" /><path class="b" d="M34 32l10-4-2 16-6-4z"/>',
  cartogram: '<rect class="a" x="8" y="8" width="14" height="14" rx="2"/><rect class="b" x="24" y="8" width="24" height="20" rx="2"/><rect x="8" y="24" width="10" height="10" rx="2"/><rect class="a" x="20" y="30" width="16" height="16" rx="2"/><rect x="38" y="30" width="10" height="10" rx="2"/>',
  bubblemap: '<path d="M10 14 24 8l8 6 14-2-2 16-10 4 2 12-14-4-8 4z" stroke-dasharray="3 3"/><circle class="a" cx="22" cy="24" r="8"/><circle class="b" cx="38" cy="18" r="5"/><circle class="a" cx="30" cy="40" r="4"/>',
  hexmap: '<path class="a" d="M16 8l8 5v9l-8 5-8-5v-9z"/><path class="b" d="M32 8l8 5v9l-8 5-8-5v-9z" transform="translate(0 14)"/><path d="M16 22l8 5v9l-8 5-8-5v-9z" transform="translate(0 6)"/><path class="a" d="M40 24l8 5v9l-8 5-8-5v-9z" transform="translate(-4 0)"/>',
  connmap: '<path d="M10 14 24 8l8 6 14-2-2 16-10 4 2 12-14-4-8 4z" stroke-dasharray="3 3"/><path d="M14 38C20 12 38 12 44 26" class="b" fill="none"/><circle class="a" cx="14" cy="38" r="4"/><circle class="a" cx="44" cy="26" r="4"/>',
  // ----- networks -----
  chord: '<circle cx="28" cy="28" r="19"/><path class="a" d="M14 14C28 28 28 28 42 42"/><path class="b" d="M44 20C28 26 28 30 16 42"/><circle class="a" cx="14" cy="14" r="3"/><circle class="b" cx="44" cy="20" r="3"/><circle class="a" cx="42" cy="42" r="3"/><circle class="b" cx="16" cy="42" r="3"/>',
  arc: '<path d="M8 40h40"/><path class="a" d="M12 40a10 12 0 0 1 20 0M20 40a16 22 0 0 1 32 0" fill="none"/><circle class="a" cx="12" cy="40" r="3"/><circle class="b" cx="32" cy="40" r="3"/><circle class="a" cx="20" cy="40" r="3"/><circle class="b" cx="44" cy="40" r="3"/>',
  adjacency: '<rect x="8" y="8" width="40" height="40" rx="3"/><path d="M21 8v40M34 8v40M8 21h40M8 34h40"/><rect class="a" x="9" y="9" width="11" height="11"/><rect class="b" x="22" y="22" width="11" height="11"/><rect class="a" x="35" y="35" width="12" height="12"/><rect class="b" x="35" y="9" width="12" height="11"/>',
};
export function icon(id, size = 56) {
  return `<svg class="ico" viewBox="0 0 56 56" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[id] || P.all}</svg>`;
}
export const ICON_IDS = Object.keys(P);
