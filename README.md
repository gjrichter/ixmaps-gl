# ixmaps-gl

**Declarative thematic maps for the WebGL era.** ixmaps-gl runs the [ixmaps](https://ixmaps.com)
map-and-theme grammar on **MapLibre GL JS** and **deck.gl**: you describe *what* to show — a data
source, a field binding, a chart type, a style — and the engine decides how to draw it, on a flat
map or a globe, from a few hundred points to millions.

[![npm](https://img.shields.io/npm/v/ixmaps-gl?color=0066cc)](https://www.npmjs.com/package/ixmaps-gl)
[![license](https://img.shields.io/badge/license-BSD--3--Clause-lightgrey)](./LICENSE.txt)

**[▶ Stage — live example maps](https://gl.ixmaps.com/stage/)** &nbsp;·&nbsp;
**[Reference and examples](./README_EXAMPLES.md)** &nbsp;·&nbsp;
**[Example maps](https://gl.ixmaps.com/index_examples.html)**

```js
ixmaps.Map("map", { mapType: "OpenFreeMap - Positron" })
  .view({ center: { lat: 45.47, lng: 9.19 }, zoom: 10 })
  .layer("stations")
    .data({ url: "stations.csv", type: "csv" })
    .binding({ geo: "lat|lon", value: "temp" })
    .type("CHART|BUBBLE|SEQUENTIAL")
    .style({ colorscheme: ["#4575b4", "#ffffbf", "#d73027"], showdata: "true" })
    .meta({ tooltip: "{{theme.item.chart}}{{theme.item.data}}" })
    .define();
```

## What it is

- **One grammar, a new renderer.** The same declarative builder API as the original ixmaps
  framework — `ixmaps.Map()`, `.layer().data().binding().type().style().meta()` — rendered with
  WebGL instead of SVG. A real, unmodified ixmaps page can run against it by swapping only the
  `<script>` tag.
- **No build step.** One browser script (`ixmaps-gl.js`) from a CDN or `npm install ixmaps-gl`;
  it defines the global `ixmaps`.
- **Compatibility-driven.** Every gap found by pointing a real ixmaps page at the engine is fixed
  in the engine, never by rewriting the page.

## Scope

| | |
|---|---|
| **Themes** | Choropleth (equal-interval, quantile, natural breaks, categorical, dominant, composite colour), bubbles, symbols, pies, bars, plots and sparklines, vectors and arrows, grids and aggregation, waffles, custom `CHART\|USER` draw functions, FEATURE geometry layers |
| **Aggregation** | Grid and cluster aggregation (count, sum, mean, categorical), value labels, zoom-dependent symbols (`chartupper` / `chartlower`) |
| **Projections** | Web Mercator, globe, and true Equal Earth / Winkel Tripel planes |
| **Basemaps** | Vector and raster basemaps by name (CARTO, OpenFreeMap, ArcGIS, OSM, …), or none |
| **Data** | CSV, JSON, GeoJSON, TopoJSON, FlatGeobuf, Parquet, PMTiles — inline, by URL, or live and refreshed |
| **Runtime** | Add, replace, hide and restyle themes live; facets and filtering; map events; camera paths; shareable view state |
| **Tooling** | Right-click theme tools (tune, edit JSON, configure, save as HTML), opt-in grammar validation, an output-regression test harness |

The complete list, options and runtime API are in the **[reference](./README_EXAMPLES.md)**.

## Quick start

```html
<script src="https://cdn.jsdelivr.net/npm/ixmaps-gl@0/ixmaps-gl.js"></script>
<div id="map" style="position:absolute;inset:0"></div>
<script>
  ixmaps.Map("map", { mapType: "OpenFreeMap - Positron" })
    .view({ center: { lat: 45.47, lng: 9.19 }, zoom: 10 })
    .layer("my_theme")
      .data({ url: "data.csv", type: "csv" })
      .binding({ geo: "lat|lon", value: "value" })
      .type("CHART|BUBBLE|SEQUENTIAL")
      .style({ showdata: "true" })
      .meta({ tooltip: "{{theme.item.chart}}{{theme.item.data}}" })
      .define();
</script>
```

Pin a version for production (`ixmaps-gl@0.2.74`); `@0` follows the latest 0.x release.

## Where to go next

- **[Stage](https://gl.ixmaps.com/stage/)** — a gallery of real maps: road accidents, census
  grids, live weather, earthquakes, fires, fuel prices, urban centres, and more, each with a
  "see code" link.
- **[Reference and examples](./README_EXAMPLES.md)** — supported themes and options, the runtime
  API, porting a flat page, testing, and the demo-page index.
- **[Example maps](https://gl.ixmaps.com/index_examples.html)** — small isolated demos of each chart type and
  classification method.
- **[ixmaps-flat](https://github.com/gjrichter/ixmaps-flat)** — the original SVG/Leaflet engine
  this grammar comes from.
- **[ixmaps documentation](https://ixmaps.com)** and the **[npm package](https://www.npmjs.com/package/ixmaps-gl)**.

## License

BSD 3-Clause — see [`LICENSE.txt`](./LICENSE.txt).
