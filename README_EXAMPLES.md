# ixmaps-gl — reference and examples

> This is the full engine reference (supported themes, options, runtime API, examples). For the overview and links, see the [project landing page](./README.md).

A from-scratch, config-driven map/theme engine that exposes the **same declarative
builder API** as the original [ixmaps](https://ixmaps.com) framework —

```js
ixmaps.Map(id, options)
ixmaps.layer(name, layer => layer.data().binding().filter().type().style().meta())
```

— but renders through **MapLibre GL JS + deck.gl** instead of ixmaps' own SVG/Leaflet
engine. The goal is drop-in compatibility: a real, unmodified ixmaps page should be
able to run against this engine by swapping only the `<script>` tag that loads it.

## Why

ixmaps' declarative model (a page describes *what* to show — a data source, a field
binding, a chart type, a style — not *how* to draw it) is a good fit for a modern
WebGL rendering stack: MapLibre for basemap/vector-tile rendering and camera control,
deck.gl for large-scale, GPU-instanced point/polygon layers and clustering. This
project re-implements the ixmaps theme grammar on top of that stack rather than
patching the original SVG engine.

## Status

This engine is under active, compatibility-driven development: every gap found by
pointing a real ixmaps page at it gets fixed **in the engine**, never by rewriting the
page. It currently implements:

- **FEATURE / FEATURES** — polygon/line rendering from GeoJSON/TopoJSON and the data.js geo
  formats; `featureupper`/`featurelower` hide the layer outside their scales, and, as in flat, a
  FEATURE theme out of scale loads its data only once it comes into scale (for that view);
  flat's drop `shadow` (`shadowblur`/`shadowdx`/`shadowdy`, `maxshadow`, `shadowupper`/`shadowlower`),
  approximated with translucent outlines since deck.gl has no blur
- **CHOROPLETH** — polygon fill from a bound value: single-field numeric range
  (equal-interval, QUANTILE, NATURAL/Jenks breaks) or multi-field DOMINANT
  (per-polygon argmax, plain/`PERCENTOFMEAN`/`DEVIATION`; with a `value100` the field means are
  flat's pooled Σ field ÷ Σ value100; the tooltip's `{{theme.item.chart}}` marks the winning field; its ticks
  are the field means) or COMPOSECOLOR (additive or `SUBTRACTIVE` color blend), both with a compact
  tooltip chart for more than 6 fields, each bar with its own hover text once the tooltip is pinned, or, with `CATEGORICAL|AGGREGATE` on one field, the dominant category of
  each polygon's records (sum of the size field per category); `HEADTAIL` breaks, `DENSITY` (value per km²), flat's
  `ZEROISNOTVALUE`/`UNDEFINEDISNOTVALUE`; plus DOPACITY/DOPACITYMIN/DOPACITYMAX/DOPACITYMINMAX for
  value- or density-driven fill opacity
- **CHART\|SYMBOL\|GLOW\|CATEGORICAL\|AGGREGATE\|COUNT\|RELOCATE\|VALUES** — the
  bubble-map pipeline: AGGREGATE on ixmaps-flat's grid (hexagonal, or square with
  `RECT`; cell width from `aggregation`/`gridwidth`/`gridwidthpx`, values summed per
  cell, class breaks and legend from the aggregated cells), dynamic sizing, glow (between
  `glowlower` and `glowupper`),
  multi-point grouping, on-bubble value labels, `NORMALIZE`, chart boxes (`BOX`, `CIRCULARBOX`)
  with the item title above or below (`TITLE`, `BOTTOMTITLE`), between `boxlower` and `boxupper`.
  An aggregated item's title is "(n)" or its first record's, as in flat — except (gl only) when every
  record it holds has the same `binding.title` value: then that title.
  A `CATEGORICAL` `BUBBLE` (also `EXACT`/`AGGREGATE`) is filled and outlined as in flat, each
  bubble and each part of a grouped one: `fillopacity` (1), outlined in the category color × 0.7
  or `linecolor` (none with `NOLINES`), `linewidth` (0.1) growing with √radius (`OUTLINE`: up to the
  normal radius), the outline opaque with `linecolor`/`OUTLINE` or below fillopacity 0.5, else 0.3
- **CHART\|LABEL** — flat's value label: a rounded box sized by the bubble radius of the size value
  in the item color, with `VALUES` the value in bold; with `TEXTONLY` only the text, over a halo of
  the theme color
- **CHART\|SQUARE** — flat's bubble branch drawn as a square of side 2r (a bubble whose class shape is the full-side
  square, unless the theme names its own `symbols`); size, aggregation and `AUTOSIZE` follow the bubbles
- Chart values (`VALUES`, labels) as flat prints them: the `valuefield` value, flat's number format
  (thousands with spaces, `valuedecimals`, years without breaks), `units` after a space
- `align` (`left`, `2left`, `right`, `above`, `below`, …) and `offsetx`/`offsety` move a whole
  chart — symbol, glow, shadow, box, title and value — as flat does
- A range theme of at most two classes gets flat's one-row legend (the value range, or for a
  `$item$` count the label or field name)
- **CHART\|SYMBOL\|SEQUENCE** on AGGREGATE CATEGORICAL data — one chart per cell (or aggregation
  field value) with a symbol per category, laid out as flat does (a pile by default: the first part on the cell center, each further one
  centered on the top edge of the one before; `BASE` lifts the pile by the radii; `STAR`, `HORZ`; `RANDOM`
  puts them on a circle, and with `SORT` shuffles the order and the start angle; `CENTER` puts them all on
  the center), with
  flat's part sizes, glow and value labels
- **CHART\|USER** — a page's own chart function (`style.userdraw`: `ixmaps.<name>(SVGDocument, opt)`
  and its `_init`, as flat calls them), drawn in flat's chart units and shown as an icon at flat's size
- **CHART\|PIE** (and `PIE|DONUT`) — a pie per record (placed on its FEATURE shape by
  `binding.lookup`), a slice per value field, as flat lays them out: `SIZE` by the size field (or
  the parts' sum), `SORT`, `SYMMETRIC`/`BIGTOTOP`, `HALF*`, `AUTOCOMPLETE`, `CENTER` (the center
  part as a disc, `GLOW`), `CENTERVALUE`, `VALUES` (flat's leader-line labels; one part: inside),
  `THIN`/`XTHIN`/`THICK` donuts. `3D`, `VOLUME`, `STARBURST`, `RAYS`/`FLOWER`, `BOW`, `ZOOM` are
  noted in the console and drawn as a flat pie. `AGGREGATE` and `CATEGORICAL` (`EXACT`) pies: a pie
  per position (or aggregation grid cell, `RELOCATE`), a slice per category of the value field
  (`style.values`; other values count in the pie's size only) or per value field, slices summed
  (`SUM`, `MAX`/`MIN`, `MEAN`, `FIRST`/`LAST`, `AUTO100`), sized by the summed size field, legend
  rows summed per category; `GRIDSIZE`, `AUTOSIZE`, `DOPACITY`, the chart box/title and field100
  arithmetic on them are noted in the console, not ported
- **CHART\|VECTOR / CHART\|BEZIER** — flow lines from an item's position to its second one
  (`binding.position2` / `style.lookupfield2`: a key joined to the FEATURE shapes like `position`,
  or `"lat|lon"` fields), per record or `AGGREGATE`d per origin–destination pair (`SUM`, `MAX`,
  `MIN`), as flat draws them: BEZIER's curve (`rangescale` bow, `SHORT`, `GAP`, `REVERSE`,
  `RANDOM`), width by the size (`sizepow`, `normalsizevalue`) or `linewidth`, `POINTER`/`ARROW`
  heads (`markersize`), `GRADIENT`/`FADEIN`, `DOPACITY`/`DOPACITYMIN`, static `DASH` dashes; colored
  by `linecolor`, `colorfield` or the `CATEGORICAL`/`EXACT` category; densified, so they follow the
  globe. `VALUES` text along the curve, `DYNAMICWIDTH`, `LONG` and the dash animation are noted in
  the console, not drawn. `3D` (ixmaps-gl only; flat draws its flows flat) lifts each flow into an
  arc above the map — both ends on the ground, the top at `archeight` (default 0.3) times the
  flow's length; tilt the map with `.options({pitch: 60})` (and `bearing`, degrees) or by dragging
  with the right mouse button
- **CHART\|VECTOR\|TREE** (ixmaps-gl only) — the flows of many origins to one hub as a flow tree (Gerlt's
  distributive flow lines): the origins attach, nearest to the hub first, to the point of the tree that
  minimises `dist(origin, point) + alpha · treeDist(point, hub)`. `style.treebias` is alpha (default 0.5: 0 merges as
  much as possible, about 1 gives every origin its own shortest path), `treebiasfar` (default 0.3) lowers it
  with the origin's distance so that far origins merge more (1 = the same alpha for all). Each segment carries the
  cumulative size of everything upstream: its width and colour come from that size in class steps (`classes`,
  `breaks`, `colorscheme`), or continuous with `sizepow` / `normalsizevalue` — the width is
  `linewidth · (size / normalsizevalue)^(1/sizepow)`, no minimum share, 1 px at least. `maxcharts` draws only the
  biggest n segments of the view; `twinbow` (a part of the length, e.g. 0.05) bows the two opposite flows of a pair
  apart, `lanes: true` shifts them into two lanes instead. Items are grouped by the second position, one tree per
  hub. `examples/vector_tree.html`
- **Flow dashes** (`DASH`, or `style.dash: true`; plain VECTOR/BEZIER and TREE): `style.dash: false` draws a `DASH`
  theme solid and `true` dashes one without the flag, live with `changeThemeStyle`. `dashlength` / `dashgap` set the
  dash and the gap in stroke widths (at least 8 and 6 px) or, with `dashunits: "px"`, in pixels at the object scale;
  `dashspeed` is the seconds of a dash cycle (default 2); `linecap: "round"` ends the dashes in half circles.
  Without the keys the dash is flat's: one long dash of 50 units and a short gap
- **CHART\|BAR** (and `BARS`) — a bar chart per record or, with `AGGREGATE`/`CATEGORICAL`, per
  item (aggregated as the pies), a bar per value field or category, as flat draws it: width and
  length by `SIZE` (size field or the values' sum, `sizepow`), `normalsizevalue`, `rangescale`,
  `COMPRESS`/`EXPAND`; `HORZ` (to the right, the first bar on top), `STACKED` (one column, values on
  leader lines with their share), `SORT`, `UP`, `CENTER`, `SPACED`, `THIN`/`THICK`, `NOZERO`,
  `NONEGATIVE`/`ONLYNEGATIVE`, `LEFT`; negative bars; `POINTER`/`ARROW` pointers (sized by the
  value with `SIZE`, negative ones pointing down in `fadenegative`), `OFFSETMEAN`/`OFFSETMEDIAN`/
  `DEVIATION`; `VALUES` (beyond the bar or inside it, `valuedecimals`, `units`, `DTEXT`,
  `VALUEBACKGROUND`/`CTEXT`), `FADEIN`/`FADENEGATIVE`, `fillopacity`/`linecolor`/`linewidth`;
  `BOX` and `TITLE`; `XAXIS` (`style.xaxis`, else `label`; one per column with `gridx`) below the bars,
  as flat, 45° up. `COLUMN` with `3D` (ixmaps-gl only; flat draws plain bars) stands each bar up as a 3D
  column (deck.gl `ColumnLayer`, cylinders, or square with `SQUARE`): the column's height is the bar's
  length, its width the bar's, both in map metres: like a native deck.gl column it is fixed in the world, so
  unlike the px-sized ixmaps charts it grows and shrinks with the map and is not rescaled by `objectscaling`
  when the zoom changes (the metres are the bars' at the zoom where the object scale is 1, `normalSizeScale`, else at
  the first draw); tilt the map with `.options({pitch: 60})`; sizing (`SIZE`, `normalsizevalue`, `sizepow`,
  `rangescale`, `scale`), classes and colours are the bars'. Not drawn on columns: `VALUES` texts, `BOX`/`TITLE`,
  `DECLUTTER`, negative bars (drawn up). A ColumnLayer has one radius, the mean of the bars' widths.
  `VOLUME`, `DOTTED`, `TRENDLINE`, `ZOOM`, `3D` or `COLUMN` alone and
  field100 arithmetic are noted in the console and drawn as plain bars (`SMALLARROW` as `ARROW`).
  The tooltip's `{{theme.item.chart}}` is the item's bars enlarged (an SVG, 240 px wide: the same bars,
  colors, stacking, `gridx` columns, `SORT` and `XAXIS` texts), over the item's own range — the tallest
  bar or stack fills the chart — and without the value texts; `style.tooltiptable: "true"` adds the table
  of the values below it. `POINTER`/`ARROW` charts keep the table
- **CHART\|WAFFLE** — a square per count, as flat draws it: a part per value field or, with
  `CATEGORICAL|AGGREGATE`, per category of each item's records; the parts in order (`SORT`: largest
  first), each value rounded to its cell count, filled from the bottom left, rows going up. `gridx`
  sets the columns, else 10 for `WAFFLE100`/`AUTO100` (which stop at 100 cells), else
  max(5, round(√max)); the waffle sits on a faint square (`boxcolor`/`boxopacity`, `bordercolor`).
  `AUTOSIZE`, `CLIP`, `MORPH` and the value arithmetic flags are noted in the console, not drawn
- **3D terrain:** on a map with `setTerrain` active, the symbols, boxes and texts of the point themes (deck.gl `IconLayer` / `TextLayer`) stand on the terrain — their anchor's z is the terrain's exaggerated elevation (`map.queryTerrainElevation`). The bubble discs (ScatterplotLayer) are lifted with them, so on a tilted terrain map labels and discs stay together. Polygon, line and path layers are not lifted.
- **`freezeOnPan: true`** (map option, flat's name; default off): no theme is rebuilt while a zoom gesture runs — the charts keep the layers they last built (same screen size, layout and box stacking) until the gesture ends, then one rebuild. Off, a theme that is cheap to rebuild follows the zoom step by step and a heavy one waits for the end. (Flat also freezes pans; here the option covers zoom gestures.)
- **CHART\|SYMBOL\|CATEGORICAL\|MULTIGRID** (also `MULTIFIX`) / **MULTIQUAD**, **MULTISQUARE** — one symbol per record
  (no `AGGREGATE`), the records at one position side by side: MULTIGRID in rows of `gridx` (default 7) going
  up, with `UP` in columns; MULTIQUAD / MULTISQUARE in growing squares. The step is the chart size
  (2 · normal radius · `rangescale`); `SORT` orders the records by class; one `BOX` / `TITLE` around the whole
  grid of a position
- **DOT** — the simplest base symbol (fixed-radius, unclustered points)
- **PLOT** — a small line/area chart per item over its value fields (flat's per-item PLOT
  geometry: first point at the item, `scale`/`rangescale`, FIXSIZE markers), or over one
  categorical field with `CATEGORICAL|AGGREGATE` (long data, one item per position; `LASTPOP` puts
  a circle on the last point of a per-item chart), or one per grid
  cell with `GRIDSIZE` (a categorical field's series, e.g. one value per year; fitted into the
  grid cell as flat does — the curve spans (n−1)/n of the cell × `scale` for n values, and `linewidth` is
  1/30 of one X step per unit, so a big `linewidth` over many values is thin —, with `BOX`/`TITLE`; the
  title is the cell's first record). The
  `XAXIS` labels need `BOX` and `GRID` too, as in flat; `XAXIS` alone draws none. A grid plot's value
  range is as tall as the curve is wide × `rangescale`; the area fills to the value-0 level (negative values fill upward) and `FADE` fades it; `align` / `offsetx` / `offsety` move a plot as in flat (flat units, PLOT keywords, one place for every chart type); with
  `style.ranges` every segment takes the colour of its own value's class (the colorscheme sweep, no
  `RANGES` flag needed); `LASTPOP` puts a dot on each cell's last point (`linewidth` × `markersize`).
  `BOX` + `GRID` draw flat's coordinate grid: y lines and labels on the axis' rounded steps (the zero
  line solid), plus x ticks and labels from `style.xaxis`
  · `gridx` draws several curves in one chart, as flat: the value fields come x-major (all curves' first
  values, then all second ones …), value i on curve i % gridx at x ⌊i / gridx⌋, each curve in its own
  colorscheme color; `STACKED` stacks them (with `AREA` a band per curve), the legend lists `style.label`
  (one row per curve; a stacked area top to bottom). `field100` (`FRACTION`, `PERMILLE` …) on an
  `AGGREGATE` chart is applied to each item's sums, as in flat
  · `PLOTVAR` (flat's plot of variation) adds the theme's mean ± standard deviation of every value field
  (the records' mean, or with `MEDIAN` the items' median; σ over the items): with `LINES` a grey band and
  the means as a dotted line (band opacity 0.4, flat 0.2), else a bar with ticks at every x
  · the tooltip's `{{theme.item.chart}}` is the chart enlarged, on flat's coordinate grid over its own
  value range, in the shape it has on the map
  · PLOT charts (per item and per grid cell) are drawn from their SVG drawing in the chart pane over the
  map (see `CHART|USER` below), as flat draws them — sharp at every zoom, line widths as set — while at
  most 2000 are in view; with more, as WebGL icons
- A native interactive legend (default bars, `SIMPLELEGEND`, `COMPACTLEGEND`,
  `NOLEGEND`, `TEXTLEGEND`; light/dark color themes; corner or flat `align` option;
  collapsible, collapsed by default on narrow/mobile screens). As flat's `#map-legend` it is one box:
  the themes' legends one after the other in theme order, leaving out a theme hidden or out of scale;
  a range theme of 5 classes or more without `label` gets flat's one-line color bar (with DOPACITY and an
  alpha field, flat's three-row opacity grid); `style.label` names the classes; the opacity slider comes
  with the type word `CHOROPLETH`, the size slider with `CHART`/`BUBBLE`/`DOT` (as in flat, 25-200 %, but relative: 100 % is the theme's own `scale`,
  so a theme with `scale: 0.2` runs from 0.05 to 0.4)
- A standard facets API (`ixmaps.data.getFacets`/`showFacets`,
  `window.__setFacetFilter`) for building filterable sidebars
- Globe (orthographic) projection alongside flat Mercator

Not yet implemented: the `QUAD` base type. SYMBOL shapes: the built-in ones and image-URL
symbols are described under [Symbols](#symbols).
The top-of-file comment in [`ixmaps-gl.js`](./ixmaps-gl.js) is the single source of truth
for scope; this list only summarises it.

### KDE bands as terraces

`.type("KDE")` draws the density bands as extruded terraces, so a tilted view (`.options({pitch: 60})`) shows them
as mountains. `style.kdeheight` is the height of the top band in bandwidths, the lower bands in equal steps (the
heights are fractions of the visible maximum and in metres tied to the bandwidth, so the shape keeps its
proportion with the zoom; the base is at sea level, not terrain). Unset it is 0.1: thin solids at opacity 0.25.
An explicit value above 0 gives opaque terraces (0.9; an explicit `fillopacity` wins); 0 keeps the flat polygons.
`examples/kde_terraces.html`

`.type("KDE|LINES")` draws only the outlines of the bands (isolines) in the band colors: no fill, no terraces,
`style.linewidth` px wide (default 1.5), opaque unless `fillopacity` is set. At runtime
`changeThemeStyle(id, "type:LINES", "add" | "remove")` switches between the two.

### Page scripts, named data and the runtime API

A page's `.require(url)` scripts (page code, e.g. a user chart function) load in order before the
layers are built. `ixmaps.map()` is the map handle as in flat — its calls wait until the map is ready —
with `add(theme, flags)` / `replace` / `replaceTheme` / `remove`, `changeThemeStyle` for any style key,
`getZoom()` (flat's zoom), `resize()`, `attribution(text)` (the page's attribution, bottom left on the map as in flat, in the style of the basemap credit and on its line, dark on a dark map like the zoom buttons — also
`.attribution()` on the builder, the `attribution` map option and `ixmaps.setAttribution(text)`; the basemap's credit stays bottom right), `setBasemapOpacity` and `setMapType(id)` (also `setMapTypeId`, `mapType`: a basemap name reading dark/black/night/matter loads CARTO Dark Matter, any other name CARTO Positron, a color a plain background — the same rule the `mapType` option follows at start); the page's `htmlgui_onNewTheme(id)` and
`htmlgui_onZoomAndPan()` (also once on load) are called (as in flat, a theme swapped in with `replace` comes last
in the legend, while FEATURE and CHOROPLETH shapes always draw under the charts), and `map`, `getZoom` and flat's
`formatValue` exist as globals. `.data({name})` without a URL waits for data of that name: from
`ixmaps.setExternalData(data, {name})`, or from a broker — `.data({query, name, type: "ext"})`
registers the query function as `ixmaps[name]` and calls it with flat's options (`ext`, `theme`,
`setData`); a theme reloads when new data of its name arrives. Charts on a FEATURE layer are placed
as in flat: joined by `lookup` (`lookupdigits`, `lookuptonumber`, `lookuptoupper`), the first shape of
an id wins, a polygon's position is flat's shape center (the vertex mean in Mercator), a theme on
`"a|b"` is placed on each layer (with `DIFFERENCE`, on the last). `aggregationscale` (alias of
`aggregation`) picks px, meters or a grouping field by scale on flat's grid origin; `chartupper`/
`chartlower` (else `layerupper`/`layerlower`) hide a theme outside their scales; `.filter()` takes
flat's grammar (`WHERE a > 5 AND b NOT x`, `LIKE`, `IN`, `BETWEEN`, `$field$`, or a plain regex).

### Handle API

The main interface is flat's handle chain: `ixmaps.map()` — or `ixmaps.map("name")` for the map
with that `name` in its `Map()` options, so several maps on one page can be addressed separately
(no name: the last built map, as in flat). From the map handle, `map("name").theme("themename")`
returns the theme handle (flat's `themeApi`):

```js
ixmaps.map("map1").theme("mytheme").changeStyle("scale:1.2", "factor");
ixmaps.map().theme("mytheme").show();  // also hide(), toggle(), remove(),
                                       // replace(theme), markClass(n), unmarkClass(n)
```

Projection changes never need the project machinery: `map().setProjection("globe")` (or `"mercator"`)
swaps the MapLibre projection and rebuilds the projection-dependent layers — themes, data and the
current view are never touched (unlike `setProjectJSON`, which re-defines every theme to change
the projection and, without `"keepview"`, resets the view).

Calling `ixmaps.Map()` again for a div that already holds a map shuts the old map down first —
its MapLibre map and WebGL context, window listeners, animation loop, timers and registered themes —
so a page may rebuild its map to switch data without piling up hidden maps. `map().destroy()` does
the same on request (e.g. before removing the map's div from the page).

`CHART|USER` themes (a page's own `userdraw` chart function) and SVG PLOT charts are drawn as flat
draws them, as SVG, and shown in a chart pane over the map. By default that pane is one 2D canvas:
each chart's SVG is rasterized once at its on-screen resolution (many charts per image, decoded
together), and every frame draws the bitmaps with `drawImage` — smooth while the camera pans,
rotates or tilts, with no DOM element per chart and no shared WebGL icon atlas. While the camera
moves a chart shows the nearest raster it has; when it stops, the charts are rasterized again at
their settled size, so they are sharp at rest. On a tilted camera farther charts are smaller, as
deck.gl's billboards. Picking/tooltips run on a transparent deck layer at the same positions; on a
tilted map or one with 3D terrain (where that ground layer no longer lies under the upright charts,
or lies under the terrain) the chart under the pointer is taken from the charts' screen rectangles.
`.options({chartcanvas: false})` (or `window.ixmapsGlChartCanvas = false`, or `?ixgl-chartsvg` in
the page URL) keeps the charts as live SVG elements instead — vector at every frame, but a rotation
or tilt re-styles every chart element per frame. SVG drawn as an image cannot load external images:
a USER chart that links images by URL needs the SVG pane.

The historic global forms remain as compatibility wrappers and dispatch on arity: the canonical
theme-first `ixmaps.changeThemeStyle(themeId, "style:value", "set")` and `ixmaps.removeTheme(id)`
(htmlgui.js), the handle method `map().changeThemeStyle(theme, style, flag)`, and the older
map-first pages calling `ixmaps.changeThemeStyle(null|mapName, themeId, style, flag)` /
`ixmaps.removeTheme(null|mapName, id)` / `ixmaps.setBasemapOpacity(null|mapName, opacity, mode)`
— where a registered map name targets that map and a null or unknown name the last built one.
The `ixmaps.Map(div, opts, callback)` callback receives the builder for its own
`.options().view().layer()` chain, which also carries flat's mapApi handle methods
(`setView`, `replace`, `show`, `getThemes`, … — htmlgui_flat.js), each delegated to the handle
of that map's options name — so a page that keeps the callback object as its map handle,
as flat pages do, works unmodified.

### Zoom levels

Zoom numbers in the ixmaps API are ixmaps-flat's, i.e. Leaflet's (256px tiles):
`.view({center, zoom})`, `view([lat, lng], zoom)`, the `zoom` of a project map
(`loadProject`/`setProjectJSON`) and the `zoom` `getProjectString()` returns. MapLibre
works on 512px tiles, so ixmaps-gl shows ixmaps zoom *z* at MapLibre zoom *z* − 1 — the
same area a flat page shows. Map scales (`aggregation`, `valueupper`, `featureupper`/`featurelower`
and `boxupper`/`boxlower` thresholds, `normalSizeScale`) are computed from the zoom that is
actually displayed; the `normalSizeScale` option key is matched in any spelling
(`normalsizescale`), as flat does. Code that talks
to the MapLibre map directly (`api.map.getZoom()`, `jumpTo`) sees MapLibre zooms.

**True Equal Earth and Winkel** are opt-in with the map option `mapProjection: "equalearth"` or `"winkel"` (the true Winkel Tripel, cos φ1 = 2/π — flat's own Winkel is wider; one plane registry serves both, and both planes share the same zoom: the world is as wide at the same view zoom). MapLibre only
knows Mercator and globe, so the engine maps every real `[lon, lat]` through the Equal Earth
formula once, when the data is read, onto a Mercator-linear "plane" (the longitude spans
360° pseudo-degrees, the pole sits at about ±65.5° pseudo-latitude). MapLibre and deck.gl then
draw that plane unchanged — pan, zoom, picking and pixel-sized charts need no special case. At the
API boundary the engine converts back, so `view()`, `getBounds()`, `getCenter()`,
`getProjectString()` and `mapclick` all speak real lon/lat and the ixmaps zoom is the same
pixels-per-unit as flat's Equal Earth. Geometry crossing the antimeridian is cut at ±180°
and a ring around a pole (Antarctica) is closed along the pole; areas, grid widths in metres
and 3D arc lengths use the real coordinates (kept as `_geo` on each feature). The plane has no
tile basemap: a `mapType` that names tiles is replaced by a plain white sea (a colour `mapType`
is used as given). The plane draws **no outline by itself** — the page decides: a
`{type:"Sphere"}` layer adds it (its `colorscheme` is the sea fill, `fillopacity` the sea opacity,
`linecolor` the edge line, `"none"` for none), as on flat's world maps; without a layer, the options
`equalearthsea` (sea fill) and `equalearthline` (edge line, default `#888888`) ask for one too. A plane map ignores the project's `map` file, so the
projection cannot be switched at runtime — rebuild the map (the GHS page reloads with
`?projection=equalearth`). See `examples/equalearth_plane.html`.

Flat's Equal Earth and Winkel world maps given as a map file (`map: ".../generic/equalearth.svg"`, `winkel.svg`) are
still drawn in Mercator, but framed and scaled as flat shows them: flat fits its Leaflet view's bounds
into the projected map, so the same zoom shows a different area there (Equal Earth at zoom 2:
1.55× the Mercator scale). ixmaps-gl converts every API zoom to the MapLibre zoom with the same
pixels per degree of longitude at the view's center, and back, and sizes dynamically scaled
symbols (`objectscaling: "dynamic"`) from flat's own map scale for that map file.

### Theme normalization

Every layer definition passes through one pure function, `normalizeTheme()`, before any
renderer sees it. Its input has real ixmaps-flat's theme-definition shape (`{layer, data,
binding, style: {type, filter, title, …}, meta}` — the same shape as a theme in a flat
project JSON), and every alias rule lives there: `BUBBLE` implies `SYMBOL`, `geo` is read
as `position`, `.title()` is the legend-title fallback, and all of real ixmaps-flat's
binding aliases resolve to their targets (`values`/`fields`/`field` → `value`,
`sizefield` → `size`, `itemfield` → `id`, `text`/`valuefield` → the value-label field, …),
also when given as a style key (`.style({sizefield})` ≡ `.binding({size})`, as in flat).
flat's single lookup field (`geo`, `position`, `lookup`, `georef`, `lookupfield`, …) is read
by flat's own rule: `"lat|lon"` → points; `"geometry"` or GeoJSON/TopoJSON data → the
features' own geometry; any other single field on tabular data → a join key against the
same-named FEATURE layer — so a flat-style choropleth `.binding({geo: "code"})` works.
And as in flat, `.meta()` is merged into style first (meta wins): a style property given in
`.meta()` applies, and the meta keys (`title`, `tooltip`, `name`, `snippet`, `description`)
work when given in `.style()` too. The layer builder has all of flat's methods, including
`.field()`, `.field100()`, `.geo()`, `.lookup()`, `.encoding()`, `.query()`, `.process()` and
`.json()`; each writes the slot flat writes. Repeated `.binding()`, `.style()` and `.meta()` calls merge, as in flat
(a later value for the same key wins). The style keys read as numbers (`fillopacity`, `linewidth`, `scale`, `classes`,
…) are typed here once: `"0.8"` becomes `0.8`, also in runtime style changes (`setThemeStyle`, the legend sliders),
while anything that isn't a plain number (`"auto"`, `"12px"`) stays as given.
A page's own data processing function (`.data({process})` or `.process()`, as a function or
its `toString()`) runs like in flat: after loading, it gets the data as a data.js Table
(`column()`, `addColumn()`, …) and returns it, or nothing to keep the changed table.
The alias table is generated from the shared grammar (`test/sync-grammar.mjs`); targets
this engine doesn't implement yet (`colorfield`, `timefield`, `titlefield`, …) are resolved
but unused. It never mutates the page's own objects. Unit tests: `cd test && npm run unit`.

### World copies

At an extreme zoom-out MapLibre repeats the world side by side. The themes are drawn once, as in
flat (which repeats only its basemap tiles): the map pans freely past the world's edge, with empty
space beside it. `.options({themecopies: true})` (also at runtime) repeats the themes on every world
copy. `.options({worldcopies: false})` draws the world once for the map itself, but MapLibre then
also stops the zoom-out where the world gets narrower than the window.

### Map events, bounds and the MapLibre map

`map.on("zoomend moveend", fn)` (flat's `mapApi.on`; on the builder chain, the callback object or
`ixmaps.map()`) fires:

| event | when | handler receives |
|---|---|---|
| `ready` | the map has loaded (called at once if it already has) | `{type, szMap}` |
| `viewchange` (`zoompan`) | after every pan or zoom | `{type, szMap, nZoom, zoomChanged, panChanged}` |
| `zoomend` / `moveend` | the zoom changed / the centre moved without a zoom change | as `viewchange` |
| `click` (`itemclick`) | an item was clicked — every item, also of a theme bound by geometry only | `{type, szMap, szId, id, theme, record, lngLat, point}` |
| `mapclick` | any click on the map, background included (gl addition) | `{type, szMap, lngLat: {lng, lat}, point: {x, y}}` |
| `layerdraw` (`drawtheme`) | after every redraw, once per theme | `{type, szMap, szId, id}` |

`szId` is `theme::key` and `id` the key: the theme's selection field value (the `id`, position or lookup
field), else the feature's `id`, else its position `"lng,lat"`; `record` is the item's data record (gl
addition). `szMap` is the map's `name` option, or `null`. flat's `frozenDynamic` is not provided.
`map.off("click", fn)` removes a handler, as in flat; several event names may be given, separated by
spaces, and the names in brackets are flat's aliases.

Differences from flat: `layerdraw` fires for every theme on every redraw, panning included (flat: once per
theme as it is drawn); `ready` means the MapLibre map has loaded, themes may still be loading; view events
fire when a movement ends, not during it. The other flat event names (`mouseover`/`itemover`,
`mouseout`/`itemout`, `resize`, `layeradd`/`newtheme`, `layerremove`/`removetheme`) are accepted but never
fire; the console says so once. `ixmaps.onItemAction(null, null, {lngLat, point})` gets the click position on
a background click as a third argument; it is still called for items only when the theme has a selection
field.

`ixmaps.map().getBounds()` returns flat's `[swLat, swLng, neLat, neLng]` (`ixmaps.getBoundingBox()`
the same box as `[{lat, lng} SW, {lat, lng} NE]`); `ixmaps.map().getMapLibre()` returns the MapLibre
map itself, or `undefined` until it is built.

### Camera (gl only)

One camera object, `{center: {lat, lng}, zoom, pitch, bearing}` (`zoom` a view zoom as in `.view()`), runs
through all of these:

| call | does |
|---|---|
| `getCamera()` | the live camera as such an object |
| `setCamera(camera, {duration})` | sets it, a partial camera too; a jump, or one eased move with `duration` |
| `view({center, zoom, pitch, bearing})` | the same at build time and live, as flat's `.view()` plus tilt and rotation |
| `cameraPath(keyframes, options)` | a flight through camera keyframes |
| `cameraOrbit(options)` | the orbit preset |
| project string / `loadProject` | `map.pitch`, `map.bearing` besides `center`/`zoom` |
| save (right-click tools) | the saved page's `.view({...})` |
| `options({camerahash: true})` | the camera in the URL hash, see below |

`.options({camerahash: true})` keeps the camera in the URL hash, `#cam=lat,lng,zoom,pitch,bearing` (pitch and
bearing are left out when 0, and a missing one reads as 0), so a copied link reopens the view. It is off by
default; a string value is the hash key to use instead of `cam` (other parts of the hash, `#a=1&cam=…`, are
kept). The hash is written when the camera comes to rest (`history.replaceState`: no history entries, nothing
while it moves), read when the map is built (it wins over `.view()` and `.options({pitch, bearing})`) and
when the hash changes (back button, a pasted hash). The hash belongs to the page: enable it on one map only.
Frames that refuse `replaceState` (sandboxes) just keep the hash untouched. Also switchable at runtime with
`map.options({camerahash: …})`.

`ixmaps.map().setCamera(camera, {duration})` sets the camera from such an object, a partial one too (a channel
left out keeps its value; `center` may also be `[lat, lng]`). Without `duration` the view jumps; with
`duration` (ms) it is one eased movement. A `pitch` above the map's `maxPitch` raises it (to 85 at most).
`.view({center, zoom, pitch, bearing})` takes the tilt and rotation too, at build time (they win over
`.options({pitch, bearing})`) and on the live map. Also on the `Map()` promise (before the map is built it sets
the initial view).

#### Camera paths

`ixmaps.map().cameraPath(keyframes, options)` flies the camera through keyframes on a smooth curve
(also on the promise `ixmaps.Map()` returns; made before the map is built, it flies once it is). A
keyframe is `{center: {lat, lng}, zoom, pitch, bearing, duration, hold}`: `zoom` is a view zoom as in
`.view()`, `duration` the ms of travel to it from the keyframe before (default 3000; the first
keyframe's: the approach from where the camera stands), `hold` the ms the camera stays there. A value a
keyframe leaves out keeps the one before; the bearing turns the short way round.
`ixmaps.map().getCamera()` returns the current view as such a keyframe.

Options: `loop` (fly back to the first keyframe and on, without a seam), `speed` (a factor), `easing`
(`"ease"`, default: slow start and stop on each stretch between holds; `"linear"`, default for a
loop; or a function), `smooth: false` (straight lines between the keyframes), `channels` (the camera
values the flight drives, of `["center", "zoom", "pitch", "bearing"]`, default all; the start still
eases onto all of them), `approach` (ms of the start's ease onto the path), `stopOnGesture: false`
(a drag, wheel or touch on the map pauses the flight unless set), `onKeyframe(i, keyframe)`,
`onPause()` and `onEnd()`.

It returns a controller: `play()`, `pause()`, `stop()` (pause and back to the start), `seek(ms)`,
`setSpeed(factor)`, `destroy()`; `playing`, `time`, `duration` and `keyframeTimes` (ms).

`ixmaps.map().cameraOrbit(options)` is the orbit preset: four keyframes a quarter turn apart round a
center, as a closed linear loop that drives the bearing only (a page's own tilt or zoom changes during
the orbit stay). Options: `center` (`{lat, lng}`, default the map center), `zoom` and `pitch` (eased
to at the start, default the camera's), `degPerSec` (default 10, negative: counter-clockwise),
`approach` (ms, default 800), `stopOnGesture`, `onPause()`. Its controller: `play()` (after a pause:
round the map center of that moment), `pause()`, `stop()`, `destroy()`, `setDegPerSec(d)` (live; 0
stands still, another direction turns on from the bearing the camera has); `playing`, `degPerSec`.

The flight is one continuous MapLibre movement (linear eases chained under one `easeId`), so charts
behave as during a drag — kept or redrawn as their cost allows — instead of being redrawn in full on
every frame; a hold ends the movement and the view is drawn in full while the camera waits. See
[`examples/camera_path.html`](./examples/camera_path.html) (a recorder: navigate, add keyframes, play,
copy the JSON) and [`examples/camera_orbit.html`](./examples/camera_orbit.html).

### Click to action

flat's click-to-action (`ui/js/tools/tooltip_to_action.js`, e.g. a click on a country filters every
theme of the page to it) works as on flat: on a click on an item the engine calls the page's
`ixmaps.onItemAction(szId, item, themeObj)`, `item.szSelectionId` being the value of the theme's
selection field, and `ixmaps.onItemAction(null, null)` on a click on the map background. The
selection field, `getThemeObj(id).szSelectionField`, is the `id` binding, else the position (or
lookup) field; an aggregated item gives its first record's value. The flat script's own
`htmlgui_onItemClick`, which reads flat's SVG, is not called — the page only needs
`.require(".../tooltip_to_action.js")` (or its own `ixmaps.onItemAction`). The click still pins the
tooltip. See [`ports/index_embed_migration - Zeit online data - 2015-2020 - click2filter.html`](./ports/index_embed_migration%20-%20Zeit%20online%20data%20-%202015-2020%20-%20click2filter.html).

### Data formats and data.js

Like flat, ixmaps-gl loads the real [data.js](https://github.com/gjrichter/data.js) by default
(from flat's CDN URL, alongside MapLibre and deck.gl), unless the page has it already;
`.options({datajs: url})` loads another build, `.options({datajs: false})` none. It reads every
`.data({url, type})` format data.js knows — `csv`, `json`, `jsondb`, `jsonstat`, `ndjson`/`jsonl`,
`rss`, `kml`, `gml`, `geobuf`, `pbf`, `flatgeobuf`/`fgb`, `geopackage`/`gpkg`, `parquet` — and hands
the table to `.data({process})`, `.data({query})` and project scripts, as flat does. A data.js geo
format comes as a table with a `geometry` column; `.binding({geo: "geometry"})` turns it into
points, lines or polygons. GeoJSON and TopoJSON are read by ixmaps-gl itself (features directly),
and without data.js CSV falls back to ixmaps-gl's own parser (same rows, ~10 % faster on 1.2M rows).

`.data({type: "pmtiles", url, layer})` (gl only) draws a theme straight from a PMTiles vector
archive: MapLibre streams the tiles itself (HTTP range requests), so there is no zoom gate, feature
cap or tile-edge seam, and ixmaps-gl loads no records. `layer` names the MVT layer inside the
tiles (required). The theme is an ordinary `FEATURE`/`CHOROPLETH|CATEGORICAL` definition:
`style.values` and `colorscheme` color the `binding.value` property (a value outside the classes is
not drawn; without classes the FEATURE fill color is used), `fillopacity` (default 0.8),
`linecolor`/`linewidth` for an outline; classes marked in the legend filter the map. It draws
below every deck.gl layer. Hover and click show the theme's tooltip, filled from the feature's tile
properties; the legend shows the classes without counts. `maxzoom` is the deepest tile zoom to ask
for, when the archive's last zoom is incomplete. pmtiles.js is loaded from unpkg on first use.

### Extruded polygons (gl only)

`.binding({height: "field"})` draws the polygons of a `CHOROPLETH` theme as 3D blocks, e.g. buildings:
`style.depthunit` is the unit of the values (`"km"`, the default, or `"m"`) and `style.depthscale` the
vertical exaggeration (default 1, `0` flat). Tilt the map to see them (`.options({pitch: 55})`). Blocks
of a `type: "pmtiles"` theme are drawn by MapLibre and stand on a 3D terrain; those of every other
theme are drawn by deck.gl, stand at sea level and stay flat on the globe. See
[`ports/EUBUCCO_pmtiles_3d.html`](./ports/EUBUCCO_pmtiles_3d.html).

### Loading ixmaps-flat project files

`map.loadProject(src, flags)` (and the global `ixmaps.loadProject` / `ixmaps.setProjectJSON`)
loads a real ixmaps-flat project — an object, a JSON string or a URL — the way flat's own
`setProjectJSON` does: the map part (projection from flat's map file, `center`/`zoom`
(gl also `pitch`/`bearing`, which `getProjectString()` writes when the map is tilted or turned),
`options`) and then the themes, in order; without `add` the first theme clears the existing
ones, `replace` swaps themes by `style.name`/`meta.name`, `themeonly`/`maponly`/`keepview`
work as in flat. Themes in flat's older shape (data source in `style.dbtable*`, value field at
the top level) are translated first. It resolves to `{ themes, skipped, notes }`: a theme
that can't load is skipped with a warning, the rest still load. **Code a project names is not
run by default** — `required` scripts, `ext` data scripts and a project's `process` and `query`
functions and function-string `colorscheme`s are reported, not executed (only a page's own
`.data({process, query})` and colorscheme functions run) — and the basemap isn't switched.

A page can opt in to a project's **scripts** (`data.ext`) for script URLs under prefixes it lists —
no built-in prefixes, and a project file's own `options.trustedscripts` is ignored. Both of flat's
script contracts work: a **processing script** on a loaded file (`ixmaps.<data.name>.after` /
`.process(table, options)`), and a **broker** (`data.type: "ext"`), which loads the data itself in
`ixmaps.<data.name>(theme, options)` and hands it over with `ixmaps.setExternalData(data, {type, name})`:

```js
ixmaps.Map("map_div", {...}).options({
  trustedscripts: ["https://gjrichter.github.io/viz/", "https://raw.githubusercontent.com/gjrichter/"]
})
```

Prefixes match whole path segments; relative script paths resolve against the page. Data is parsed
by data.js, and a script runs right before its own theme loads. The
theme properties a broker sets from its data (flat's `szFields`, `szField100`, `szSnippet`,
`szTitle`, `szLabelA`, `setProperties()`, …) are applied to the theme, where flat's own style keys
would put them. As in flat, a broker whose function the page itself already defines
(`ixmaps.<name>`, page code — no opt-in needed) is called directly, and gets `data.ext` (or the
`data.url`) as `options.ext`, its data URL; only otherwise is `data.ext` loaded as the broker's
script. For brokers that query by view, like flat's bbox data providers, ixmaps-gl has flat's
`ixmaps.getBoundingBox()`, `ixmaps.refreshTheme(id)` (loads the theme's data again, in place),
`ixmaps.setTitle(html)`/`setTitleBox(text, color)`, `ixmaps.getThemeObj(id).fVisible` (false for a
FEATURE theme out of scale) and calls a page's `ixmaps.htmlgui_onZoomAndPan(zoom)` after each zoom
or pan — and also during a zoom, at the pace of the layer refresh (about every 150 ms, zoom changes only),
so zoom-dependent page state (e.g. a basemap opacity ramp) changes in step with the scale gates
(`featurelower`, `chartupper`, …) instead of after the gesture has ended. Scripts that reach further into flat's internals (`ixmaps.parentApi`, other `htmlgui_*`
hooks) aren't supported. `test/project-report.mjs` shows which themes
of your own project files gl can render.

### Symbols

`CHART|SYMBOL` draws one symbol per item (per category with `CATEGORICAL`, per part with `SEQUENCE`).
`style.symbols` names them, by color class: class `i` (the `i`-th entry of `values`, else the range
class) takes `symbols[i]`, and the last entry repeats when the array is shorter than the classes.

- **Built-in shapes:** `circle` (default), `square`, `diamond` (= `carot`), `triangle`, `roundrect`,
  `hexagon`, `cross`, `label`, `empty`. An unknown name draws a circle.
- **Image symbols:** a URL ending in `.svg`, `.png`, `.jpg` or `.jpeg` (a query or `#` may follow), or a
  `data:image/svg+xml|png|jpeg` URI. The image is drawn as is, not tinted by the class color. An SVG is
  fetched and rasterized once per URL (a `viewBox` is enough, it needs no width/height); a PNG/JPEG is
  loaded by deck.gl. A page opened from `file://` cannot fetch symbol files: serve it over http(s) or use
  `data:` URIs.
- **By record field:** `symbolfield: "type"` with `symbolvalues: ["a", "b"]` maps the value of that field
  to `symbols[i]` by position, independent of the color class (for individual items, not aggregated cells).

```js
.type("CHART|SYMBOL|CATEGORICAL")
.style({ values: ["school", "shop"], colorscheme: ["#d9534f", "#428bca"],
         symbols: ["icons/school.svg", "icons/shop.svg"] })
```

### Zoom gates: `chartupper` and `chartlower`

`style.chartupper` / `style.chartlower` (`layerupper` / `layerlower` when unset) take a scale `"1:N"`. The
theme is **hidden when zoomed out beyond `chartupper`** (the scale denominator is above N) and **hidden when
zoomed in to `chartlower` or closer** (the scale denominator is at or below N). So `chartlower: "1:20000"`
shows the layer only while the view is zoomed out past 1:20000, and `chartupper: "1:20000"` only from there on
in. The scale is flat's, about `442913385 / 2^z` for the zoom `z` you give `.view()` on a Mercator map:

| zoom | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 |
|---|---|---|---|---|---|---|---|---|
| scale 1: | 432533 | 216266 | 108133 | 54067 | 27033 | 13517 | 6758 | 3379 |

`featureupper`/`featurelower` gate FEATURE themes the same way, `glowupper`/`glowlower` the glow halo.

A theme out of its range when the map opens loads no data until it comes into scale, as in flat; while it
loads, the map shows the theme's `meta.splash` (or "loading data ..."). For a large file,
`.data({ url, type: "csv", preload: true })` (gl only; flat ignores it) downloads the file once the map is idle
after its first draw, without decoding or parsing it, so the page doesn't stall; the theme then reads it from
memory when it comes into scale. Only `csv`, `geojson` and `topojson` are preloaded. The file is held
uncompressed (a server's gzip is undone on download), so preload only what most visitors will zoom into.

### Aggregation grid and symbol size

`AGGREGATE` groups items into grid cells. The cell size is read, first match wins, from:

1. `aggregation` (flat's alias `aggregationscale`): scale/width pairs, e.g. `["1:1", "3px", "1:500000", "1px"]`,
   the width of the last pair for which the view is zoomed out past `1:N` (the example gives 3 px, and 1 px once
   the view is zoomed out past 1:500000); `"Npx"` is screen pixels, a bare number meters
2. `gridwidthpx`: screen pixels, constant over zoom (the recommended spelling for a fixed cell)
3. `gridwidth: "Npx"`: the same, as a string
4. `gridwidth: N` (a bare number): meters, the same cells at every zoom
5. none of them: no grid, items stay at their positions

`aggregationfield` groups the records by that field's value instead (one item per value, drawn at its records'
center), unless a matching `aggregation` pair sets a width or another field for the scale; `aggregation:
"sum"` / `"mean"` is the aggregation mode, not a field. `aggregationupper` / `aggregationlower` (`"1:N"`)
switch the aggregation off outside that scale range: each record is its own item.
`minaggregation` leaves out the cells with few records: a number is the fewest records a cell must hold, `"auto"`
is √(mean records per cell) − 1, over all cells of the theme. A cell with one record is so dropped from a mean of
more than 4 on.

`DOPACITY` on symbols, bubbles, labels and `SEQUENCE` parts fades the fill with the value (the smallest 0, the biggest
`fillopacity` × `dopacityscale`, the curve by `dopacitypow`) or with the `alpha` field (summed per cell, `"$item$"` counts
the records); outline and text stay. `DOPACITYMIN` inverts it, `DOPACITYMINMAX` fades towards the median.
The legend of a one-colour theme shows the fade as seven steps, at the opacities of the map.

With `CATEGORICAL|COUNT` and no size field the size of a symbol follows the number of records in its cell:
radius = `15 px × scale × (count / normalsizevalue)^(1/sizepow)`, scaled with the zoom (`objectscaling`, `"dynamic"` by default in gl, fixed by default in flat) and
clamped to a minimum and maximum radius.
`normalsizevalue` is the count drawn at normal size, the dataset's maximum when unset. A `normalsizevalue` of
`30` therefore draws a single-record cell at 1/30 of the normal radius: pick it near the biggest cell you expect.

`objectscaling: "dynamic"` grows every chart with the map option `dynamicScalePow` (default 3: a zoom step changes the
sizes by 2^(1/3)). `style.dynamicscalepow` sets that exponent on one theme (ixmaps-gl only, flat has the map option
only): a smaller value follows the zoom more steeply, so bubbles and flow lines on one map can grow at different rates.

### Basemaps (`mapType`)

`mapType` is resolved in this order; a name that matches nothing falls back to the last two rules, so an
unknown flat name draws CARTO Positron (the console says so once per name):

| `mapType` | style |
|---|---|
| `ArcGIS - Topo` (`terrain`), `ArcGIS - Light Gray Base`, `ArcGIS - Ocean Basemap`, `ArcGIS - Hillshade` | Esri raster tiles |
| `CARTO - Voyager` (`VT_VOYAGER`), `CARTO - Voyager (no labels)` (`VT_VOYAGER_LIGHT`), `CARTO - Positron (no labels)`, `CARTO - Dark Matter (no labels)` | CARTO vector styles |
| `OpenFreeMap - Liberty`, `OpenFreeMap - Bright`, `OpenFreeMap - Positron`, `OpenFreeMap - Dark` | OpenFreeMap vector styles |
| `OpenTopoMap` (`VT_TOPO`, `VT_TOPO_SHINY`, `VT_TOPO_TOPOGRAPHIQUE`) | OpenTopoMap raster tiles (community server, fair use) |
| `Stamen - Toner`, `Stamen - Toner Lite`, `Stamen - Terrain`, `Stamen - Watercolor` | Stamen styles as raster tiles from Stadia Maps. Free for non-commercial use; the page's domain must be registered in the Stadia dashboard (`localhost` works as is). No key in the engine |
| flat's MapTiler names `VT_OPENSTREETMAP`, `VT_BRIGHT` | OpenFreeMap Liberty / Bright (`VT_BRIGHT_LIGHT` stays CARTO Positron) |
| `VT_BASIC*`, `VT_TONER*`, `VT_DATAVIZ`, `VT_DATAVIZ_LIGHT` | CARTO Positron |
| any name containing `dark`, `black`, `night` or `matter` | CARTO Dark Matter |
| everything else | CARTO Positron |

**Gray basemap (gl only):** `.options({ basemapgray: true })` or `map.setBasemapGray(true|false)` turns the basemap gray: every color of the basemap style becomes its gray equivalent (raster basemaps get `raster-saturation: -1`), while thematic layers keep their colors. `false` restores the original colors; a basemap switch (`setMapType`) stays gray. Sprite icons (POI symbols, road shields) keep their colors. Same layers and mechanism as `basemapopacity`.

**Whiter basemap (gl only):** `.options({ basemapwhite: true })` or `map.setBasemapWhite(0.3)` boosts the basemap contrast around mid-gray (gain 1/(1-w), MapLibre's own `raster-contrast` curve): light areas such as sea and pale land clip to white, dark lines and labels stay dark or get darker. `true` = 0.3 (with `basemapgray` the sea of ArcGIS Topo is white, relief and labels stay visible; 0.7 and up whitens nearly everything on pale basemaps), numbers go from 0 to 0.95, `0` restores the original colors. A saturated blue sea can keep a faint cyan tint; combine with `basemapgray` for a neutral white. Works on vector and raster basemaps, on any page background, and survives `setMapType`.

**3D terrain (gl only):** `.options({ terrain: true })` puts the map on a 3D terrain with a hillshade; a number is the vertical exaggeration (`true` = 1.5), `false` turns it off. `hillshade` is the strength of the shading from 0 to 1 (default 0.45 with terrain, `false` for none) and also works without terrain. Both can be changed at runtime with `map.options({...})` and survive `setMapType`. The basemap and `type: "pmtiles"` themes lie on the relief and point symbols stand on it; other polygons and lines stay at sea level. Not available on the Equal Earth and Winkel maps. The elevation tiles are Mapzen terrarium tiles from AWS Open Data. A terrain the page has set itself is left alone. See [`ports/PAI_terrain_gray_3d.html`](./ports/PAI_terrain_gray_3d.html).

### Adding and replacing themes at runtime

`ixmaps.map().add(theme, "replace")` adds the theme the first time and swaps it on later calls, matched by
the theme id, `style.name` or `meta.name`. Give the theme a `name` in `.meta()`: the name passed to
`ixmaps.layer("name", …)` is not the id, and without one `"replace"` cannot find the old theme and adds a second. `ixmaps.map().remove(id)` removes it.

### Theme tools add-on (right-click menu)

As in ixmaps-flat, every map has a context menu. Its code is a separate file,
[`ixmaps-gl-tools.js`](./ixmaps-gl-tools.js), which the engine loads from the same folder as `ixmaps-gl.js` (so
the CDN copy of the same version when the engine comes from the CDN) on the first right-click on a map, not
with the map; Ace and the grammar registry load only when edit or config first opens. The map option
`themetools` changes this:

```js
ixmaps.Map("map_div", { mapService: "leaflet_vt", themetools: false }, map => …) // no tool bar
ixmaps.Map("map_div", { themetools: "https://example.org/ixmaps-gl-tools.js" }, …) // the add-on from there
```

The map option `toolsbutton: true` adds a Tools button among the map controls (below zoom and compass; a way into the
menu on a touch screen) and a ⋮ on each legend panel that opens the menu for that theme. The menu's **Data table**
shows the records of a theme as a sortable, filterable table (1000 rows drawn, the CSV download has every record).

(MapLibre keeps the browser's own menu off the map either way, for right-drag rotation.) A page can also load
the add-on itself, after the engine and before its own map script; the engine then loads nothing:

```html
<script src="ixmaps-gl.js"></script>
<script src="ixmaps-gl-tools.js"></script>
```

A right-click without dragging opens a tool bar;
right-drag still rotates the map. **tune** opens a dialog for the theme under the cursor (otherwise the
topmost chart or choropleth theme, with a picker when the map has several):

- sliders that change the style live: size (`scale`), opacity (`fillopacity`), `linewidth`, value label size
  (`valuescale`, VALUES themes), glow strength (`opacity`, GLOW themes) and the aggregation width (AGGREGATE
  themes: a factor of the original `aggregation` brackets, `gridwidthpx` or `gridwidth`), plus `shadow`
- switches for the GLOW, VALUES and AGGREGATE flags; they rebuild the theme, keeping the tuned style and its
  place in the stack
- Reset rebuilds the theme as it was when first tuned

CHOROPLETH and FEATURE themes get opacity and line width.

**edit** shows the theme's definition (`layer`, `data`, `binding`, `style` with its `type`, `meta`, including
the values tuned since) as JSON in a code editor. The editor is [Ace](https://ace.c9.io), loaded from cdnjs
the first time edit opens; until then, or offline, it is a plain text box. Inline data (`data.obj` and other
large values under `data`) and functions show as `"<kept: data.obj — 120 features>"` strings and are put
back on Apply. Apply (or Ctrl/Cmd+Enter) rebuilds the theme in its place in the stack; a JSON syntax error is
shown with the cursor at it, and nothing is applied. Revert rebuilds the theme as the editor first showed it.
Set `ixmaps.themeTools.aceUrl` before the first edit to load Ace from elsewhere.

**config** is the complete theme configurator, in six tabs; Apply rebuilds the theme, Revert goes back to it as
first shown:

- **visual** (the first): the [Smart Data Loader](./app/ixmaps-loader_70.html)'s way of setting a theme, read
  from the theme on the map. A picker with the loader's visualizations and icons — dots, sized bubbles,
  hexbin, hexbin sized, heatmap, MapLibre heatmap, KDE — writes the loader's type, flags and style for the
  chosen one and keeps the theme's other flags, data and position (a theme's `aggregation` brackets wait while
  it is a hexbin, which takes its own grid). The value and size (or weight) fields are lists of the data's
  fields; a text value makes the theme `CATEGORICAL`, with its values and one color per value. The theme's
  colors are editable one by one, and about 110 palettes (the loader's and ixmaps-flat's, with swatches)
  apply with the theme's class count. Sliders for the chosen visualization (opacity, size, size ramp, grid
  width, heatmap radius and intensity, KDE bandwidth, line width; opacity, size and line width live) and
  switches for glow, aura, values and shadow. Choropleth and feature themes keep their kind (a choropleth's
  field switches it between `CATEGORICAL` and classed); other chart types (pie, bar, …) show as custom
- **type**: the kind (`CHART|BUBBLE`, `CHART|PIE`, `CHOROPLETH`, `HEATMAP`, …) and the flags, the common ones
  as switches by group (classification, aggregation, size, look, legend), any other one added from a list
- **style**, **binding**, **data**, **meta**: the common keys by group, with color pickers (one per color of a
  `colorscheme`), opacity sliders, the data's field names offered for binding fields and the data types for
  `data.type`; the theme's other keys below them, and any key added from a list. A value that does not parse
  (a number field with text in it) is marked and blocks Apply; an empty field removes the key

The lists of every key and flag come from the [ixmaps-grammar](https://github.com/gjrichter/ixmaps-grammar)
registry (`grammar.runtime.json`, loaded from jsDelivr the first time config opens; `ixmaps.themeTools.grammarUrl`
overrides it). Keys and flags the registry says ixmaps-gl ignores show in grey italics. Without the registry the
dialog shows the common keys only. Inline data and functions show as kept, not editable.

**save** downloads the map as a standalone HTML page (or copies its HTML): `ixmaps-gl` from jsDelivr at the
running version, `ixmaps.Map()` with the map's options (`getMapOptions()`: the `Map()` options with the current
`mapType`, and those set with `.options()`), the current view (center, zoom, bearing and pitch in `.view()`; the globe
projection after load) and one `ixmaps.layer(name, l => l.data().binding().type().style().meta())` per theme,
in stack order, as defined now — tune, edit and config changes included. Relative data URLs are made absolute
against the page; inline data is embedded up to about 2 MB, and a theme with more (or with data a page cannot
hold, e.g. a class instance) is left out with a comment. Functions are saved as their source, with a warning:
they may need code of the original page. The page's own code (panels, buttons, scripts) is not part of the
saved page. The file name comes from the title (`Injured (AREU)` → `injured_areu.html`).

The add-on also defines flat's `ixmaps.popupTools()`, `ixmaps.popupThemeEditor(themeId)` and
`ixmaps.popupThemeConfigurator(themeId)` unless the page has its own, and `ixmaps.themeTools.tune(themeId)` /
`.edit(themeId)` / `.config(themeId)` / `.save()` / `.close()`; `ixmaps.themeTools.mapHtml(title)` returns the
saved page's HTML of the last built map. Demo:
[`examples/theme_tools.html`](./examples/theme_tools.html).

### Text on labels

`CHART|LABEL` (with `TEXTONLY` for the text alone) writes the item's value. A text field bound as the *value*
reads as 0, as in flat, and shows nothing visible; the console says so once. To show a text, as in flat, keep a
numeric `value` (or `size`) binding and name the text field in `style.valuefield`, or `"$title$"` for the
`title` binding:

```js
.binding({ geo: "geometry", value: "count" })
.type("CHART|LABEL|TEXTONLY|VALUES")
.style({ valuefield: "name" })
```

With `CATEGORICAL` the value field holds the categories and `valuefield` names the text. The text is drawn as a
single-color glyph with a halo, so an emoji comes out as a monochrome silhouette (seen in a headless Chromium
test): use image symbols (see Symbols) for colored icons.

### Runtime filtering

A theme's records can be filtered in place, without redefining it, with flat's `changeThemeStyle`:

```js
ixmaps.changeThemeStyle("mytheme", 'filter:WHERE "type" = "school"', "set");
ixmaps.changeThemeStyle("mytheme", "filter", "remove");
```

The same through the handles, `ixmaps.map().changeThemeStyle(id, style, flag)` and
`ixmaps.map().theme(id).changeStyle(style, flag)`; with `null` as the id every theme but the FEATURE ones is
changed. The expression is flat's filter grammar: `WHERE field op value` clauses joined by `AND` with `=`, `!=`,
`<>`, `<`, `>`, `<=`, `>=`, `BETWEEN … AND …`, `IN (…)`, `LIKE` and `NOT` (see `test/unit/filter.test.mjs`).
(`npm run runtime` in `test/` checks these calls in a browser.)

### Porting a flat page

How the calls of a flat page map to gl; "tested" means `test/runtime.mjs` runs it in a browser.

| flat | gl |
|---|---|
| `ixmaps.Map(div, opts, function (map) { … })` | the same; the callback gets the map builder (`view`, `options`, `layer`, `on`, …) |
| `var myMap = ixmaps.Map(div, opts).view(…)`, `myMap.then(map => …)` | the same, `myMap` is the builder and a thenable |
| `myMap.layer("name").data(…)…define()` | the same, before and after the map is built (tested) |
| `myMap.layer(theme)`, `myMap.layer(theme, "direct")` after the map is built | the same (tested); up to v0.2.33 these silently added nothing |
| `ixmaps.map().layer(theme)`, `ixmaps.map().add(theme, "replace")` | the same (tested) |
| `ixmaps.changeThemeStyle(id, 'filter:…', "set")` | the same (tested), see Runtime filtering |
| `map.getBounds()` | `ixmaps.map().getBounds()`, from v0.2.33 |
| `map.on(event, fn)` | `map.on` / `map.off`, see Map events |
| `ixmaps.hideTheme(id)` / `ixmaps.showTheme(id)` | not provided: `ixmaps.map().theme(id).hide()` / `.show()` or `ixmaps.map().setThemeVisible(id, bool)` |
| `ixmaps.flyTo(…)` | not provided: `ixmaps.map().view([lat, lng], zoom)` |
| no `objectscaling` option: symbols keep their size at every zoom | gl's default is `"dynamic"`: symbols grow with the zoom from `normalSizeScale`. `.options({objectscaling: "fixed"})` draws them as flat does (any value but `"dynamic"` is fixed in both) |

### `CHART|USER` draw function

`style.userdraw` names a function (`ixmaps[name]`, or a dotted path on `window`). It is called as
`fn(document, opt)` for each chart, after an optional `name_init(document, {target, theme})` once per draw.
`opt` holds `target` (the SVG group to draw into), `theme`, `value`, `values`, `size`, `maxSize`, `color`,
`class`, `flag`, `ccolor`, `item` (`{szColor, szLabel, szTitle, nCount, nSize}`) and `dbRecord` (the item's data
record, also the place to read the category). `size` is in flat's chart units, `maxSize` (300) being the
normal radius: one unit is `15 px × scale × zoom factor / 300`. The chart is drawn around 0,0.

With `CHART|USER|AGGREGATE` over several value fields (`.binding({values: "a|b|c"})`) a multi-record cell gets the
fields' sums in `opt.values` (their mean under `MEAN`), as flat's `nValuesA` — a chart that reads `values[k]` draws
for cells of several records too.

The `DECLUTTER` type flag (`CHART|USER|DECLUTTER`, `CHART|BUBBLE|DECLUTTER`, `CHART|SYMBOL|DECLUTTER`, `CHART|PIE|DECLUTTER`, `CHART|BAR|DECLUTTER`, `CHART|WAFFLE|DECLUTTER`, `CHART|PLOT|DECLUTTER`, `CHART|SEQUENCE|DECLUTTER`, `CHART|LABEL|DECLUTTER`) moves charts that
overlap on the screen apart (a sweep over their boxes, at most 2000 charts in view; above that it is skipped with a
console warning). Each moved chart keeps a dot at its real position and a thin leader line to where it stands; for USER
charts picking, `BOX` and `TITLE` follow the moved chart. The layout is made again at every zoom, never while the map
moves. VECTOR charts do not take the flag. `DECLUTTERRIGHT` (in addition to `DECLUTTER`) moves only sideways: the right-hand chart of two overlapping ones goes to the right, unless they overlap mostly sideways, then vertically, half each way; it suits side-by-side bar charts. A SEQUENCE chart is parted by its parts' extent; a LABEL chart by its box (text-only: by the text's estimated width). Charts of different themes are not parted from each other. A grid PLOT (GRIDSIZE, a chart as large as its cell) is left where it is. With `BOX` the overlap test grows each chart by a tenth of its size (and a title line with `TITLE`), an estimate, not the measured box; a bar chart's own `align` offset is not part of its overlap test. `examples/declutter_bubble.html`, `examples/declutter_pie_bar.html`, `examples/declutter_waffle_plot.html`, `examples/declutter_sequence_label.html`,
`examples/dumbbell_bars_user.html` use it.

### Headless, CI and offline

A headless Chromium has no GPU: start it with `--use-gl=swiftshader --enable-unsafe-swiftshader
--ignore-gpu-blocklist`. deck.gl then logs "GPU stall due to ReadPixels", which is harmless. The engine loads
`maplibre-gl@6.11.2` (module and css) and `deck.gl@9.4.0` and `mustache@4.2.0` from unpkg, `data.js` from
jsDelivr (`gh/gjrichter/data.js`), and on demand `d3-array@3.2.4` and `d3-contour@4.0.2` (jsDelivr) and the
`ixmaps-grammar` validator; mirror these to run offline. Page-level script and data URLs are not
configurable yet.

## Quick start

Load the engine from jsDelivr, pinned to a release tag (or `@main` for the latest commit):

```html
<script src="https://cdn.jsdelivr.net/gh/gjrichter/ixmaps-gl@v0.2.73/ixmaps-gl.js"></script>
```

or from unpkg, the npm package [`ixmaps-gl`](https://www.npmjs.com/package/ixmaps-gl)
(`https://unpkg.com/ixmaps-gl` for the latest version; `npm install ixmaps-gl` installs the same
browser script, which defines the global `ixmaps`):

```html
<script src="https://unpkg.com/ixmaps-gl@0.2.73/ixmaps-gl.js"></script>
```

or use a local copy (`<script src="ixmaps-gl.js"></script>`). A minimal page:

```html
<script src="https://cdn.jsdelivr.net/gh/gjrichter/ixmaps-gl@v0.2.73/ixmaps-gl.js"></script>
<div id="map_div" style="position:absolute;inset:0;"></div>

<script>
  var __theme = ixmaps.layer("my_theme", layer => layer
    .data({ url: "data.topojson.gz", type: "topojson" })
    .binding({ position: "geometry", value: "CATEGORY_FIELD", size: "SIZE_FIELD" })
    .type("CHART|SYMBOL|GLOW|CATEGORICAL|AGGREGATE|COUNT|RELOCATE|VALUES")
    .style({ colorscheme: ["#ddbb22", "#0066cc", "#ff0088"] })
    .meta({ title: "My theme", tooltip: "<b>{{theme.title}}</b><br>{{theme.item.chart}}" })
  );

  ixmaps.Map("map_div", { mapType: "VT_BRIGHT_LIGHT", mode: "pan", legend: "open" })
    .view({ center: { lat: 45.47, lng: 9.19 }, zoom: 10 })
    .layer(__theme);
</script>
```

See [`demo_accidents.html`](./stage/demo_accidents.html) for a minimal working page copied
verbatim (config included) from a real ixmaps page — the only change is which script
provides `ixmaps.layer`/`ixmaps.Map`.

### Data search in the Smart Data Loader

[`app/ixmaps-loader_70.html`](./app/ixmaps-loader_70.html) finds open data from a description ("incidenti stradali a
Palermo"): type it in the start field, in the URL field, or in the chat ("cerca dati su ..."). It searches dati.gov.it,
data.europa.eu, data.gouv.fr, HDX and Socrata, reads the head of the matching files, and offers only those that open in a
browser and hold records, marking the ones with coordinates. With an AI key (Mistral, OpenAI, Anthropic) the AI writes
the search terms and chooses among the results; without one the words are searched as typed. The page must be served over
http(s), not opened as a file. Design and limits: [`app/search/SPEC.md`](./app/search/SPEC.md).

### Yearly curves in the Smart Data Loader

When a point file has one column per year ("F2004_incidenti", "F2005_incidenti" ...), the loader recognises the series and
proposes "Curve per anno": a grid with one small curve per cell, the records of the cell summed or averaged year by year
(`CHART|SYMBOL|PLOT|LINES|AREA|GRIDSIZE|AGGREGATE`). The panel chooses the series, sum or mean, the cell size and the
vertical scale: per cell (every trend readable, heights not comparable) or common to all (amounts comparable),
and how the curves look: moving average (`SMOOTH`), rounded line (`SPLINE`), `AREA`, `FADE`, a dot per year,
`LASTARROW`. In the chat:
"mostra i feriti per anno", "aggiungi smooth". Rules and limits: [`app/SPEC-series.md`](./app/SPEC-series.md).

## Grammar validation (opt-in)

ixmaps-gl can check every theme definition against the shared ixmaps grammar
([ixmaps-grammar](https://github.com/gjrichter/ixmaps-grammar), extracted from the real
ixmaps-flat sources) and report — once per keyword, in the browser console — typos and
features this engine doesn't implement:

```text
[ixmaps-gl validate] error unknown-style-key — layer "points": unknown style key "fillOpacity" — did you mean "fillopacity"?
[ixmaps-gl validate] warning gl-unsupported — layer "waffle": type flag "WAFFLE" is not implemented by ixmaps-gl
```

It is **off by default** — nothing is fetched and nothing changes. Turn it on with any of:

```js
ixmaps.Map("map_div", {...}).options({ validate: true })  // or a validator module URL
ixmaps.validate = true                                     // before or after loading ixmaps-gl.js
```

or by adding `?ixmaps-validate` to the page URL (this only switches validation on; the
validator URL can only be set from page code).

Checked: Map() options, `.options()`, each layer's `.type()` flags, `.style()`, `.meta()`,
`.binding()`, `.data()`; layers added later (`defineLayer`); runtime `setThemeStyle` /
`changeThemeStyle` patches; and reads of `ixmaps.*` functions this engine lacks (the
`ixmaps` global becomes a Proxy in validation mode only; missing properties still read as
`undefined`). `map.getValidationReport()` returns the findings as data (`null` when off).
If the validator can't be loaded, the map loads normally without it. See
[`examples/validate_demo.html`](./examples/validate_demo.html).

For checking page files before they run, use the static checker in ixmaps-grammar
(`ixmaps-check --engine gl page.html`).

## Example / demo pages

| Page | What it shows |
|---|---|
| [`demo_accidents.html`](./stage/demo_accidents.html) | Minimal quick-start example |
| [`accidents_app.html`](./stage/accidents_app.html) / [`germany_accidents_app.html`](./stage/germany_accidents_app.html) | Full app with a facets sidebar (standard facets API) |
| [`global_power_plants_world_map.html`](./stage/global_power_plants_world_map.html) | Native legend, globe projection toggle |
| [`global_power_plants_sidebar.html`](./stage/global_power_plants_sidebar.html) | Same dataset with a facets sidebar instead of the native legend |
| [`mappa_stranieri_30.html`](./stage/mappa_stranieri_30.html) | Symbol shapes, city picker, runtime `changeThemeStyle` filtering, light legend theme |
| [`roma_incidenti_pericolosita_sidebar_gl.html`](./stage/roma_incidenti_pericolosita_sidebar_gl.html) | AGGREGATE on a gridwidth grid, facets sidebar |
| [`roma_incidenti_pericolosita_sidebar.html`](./stage/roma_incidenti_pericolosita_sidebar.html) | The same page on the **real** ixmaps-flat engine, kept for side-by-side reference |
| [`uk_collisions_2023.html`](./stage/uk_collisions_2023.html), [`app/ixmaps-loader_70.html`](./app/ixmaps-loader_70.html) | Additional real-page compatibility tests |
| [`theme_tools.html`](./examples/theme_tools.html) | Theme tools add-on: right-click tool bar, live tune dialog, JSON theme editor, theme configurator, save as HTML page |
| [`examples/`](./examples) | Smaller feature-by-feature test pages (choropleth classing modes, bubble ranges, etc.) |

Serve any of these with a static file server (they fetch remote data over HTTPS, so
`file://` won't work for most):

```bash
python3 -m http.server 8000
```

## Testing

[`test/`](./test) holds an output-regression harness: it loads every example and real-page
test in headless Chromium, records what the engine produces (every deck.gl layer's
per-item accessor output, each theme's class breaks and colors, legend and tooltips) and
compares it against committed baselines, so a refactor that changes any output is caught
with the exact layer and field.

```bash
cd test && npm install && npm test
```

See [`test/README.md`](./test/README.md).

## License

BSD 3-Clause — see [`LICENSE.txt`](./LICENSE.txt).
