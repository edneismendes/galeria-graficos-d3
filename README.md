# Which chart to use? A guide for Databricks apps

A decision tree that goes from your data type to the right chart, with an icon for each chart type, figures drawn from real São Paulo health data, and the code in React + TypeScript with Databricks Apps AppKit. Chart types AppKit does not cover get a live D3 demo and the matching code. Inspired by From Data to Viz; the tree, copy, icons and figures are original.

**Live demo:** [https://edneimendes.com.br/graph-gallery/](https://edneimendes.com.br/graph-gallery/)

## Quick start

```bash
npm install
npm run dev     # open http://localhost:5173/graph-gallery/
```

## Project layout

| Path | What it does |
| --- | --- |
| `graph-gallery/gallery.js` | Decision tree and UI |
| `graph-gallery/charts.js` | Chart catalog, SQL and AppKit snippets |
| `graph-gallery/d3charts.js` | D3 demos (hexbin, sankey and more) |
| `graph-gallery/icons.js` | SVG icons |
| `public/data/` | Sinan notifications and the São Paulo municipal mesh (open data) |

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first; every change reaches `master` through a pull request reviewed by the maintainer. Please follow the [Code of Conduct](CODE_OF_CONDUCT.md) and report vulnerabilities as described in [SECURITY.md](SECURITY.md).

More detail lives in the [wiki](https://github.com/edneismendes/galeria-graficos-d3/wiki).

## License

[MIT](LICENSE) © Ednei Mendes · [edneimendes.com.br](https://edneimendes.com.br)
