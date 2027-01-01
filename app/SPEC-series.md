# Yearly curves in the Smart Data Loader

Point data with one column per year ("F2004_incidenti", "pop_2011", "2015") is recognised as time series and drawn as one
small curve per grid cell, the cell's records summed (or averaged) year by year.

## Recognition (`ixmaps-loader-series.js`, no AI)
- A year is 1900 to 2100 in a column name, not part of a longer number, and the only year in the name.
- Columns that are equal except for the year are one series, from 3 different years on. At least 90% of the filled cells
  of a column must be numbers (first 200 records); position and code columns are left out.
- The name is what remains without the year; single letters are dropped if a word is left ("F2004_incidenti" is "incidenti").
- Years missing inside a series are named in the panel. They are not filled in: the curve joins the neighbours, and its
  steps are equally wide.
- Series are ordered by their total, the largest first (up to 5000 records, evenly spread).
- Names that say rate, mean, percentage, index or density are averaged by default, everything else is summed.

## Use
- Type "Curve per anno" (`curves`), offered only for points with a series. The heuristic proposes it; without any
  analysis ("No" to the AI) the panel only offers it. The AI gets the list of series and may choose it.
- Controls: series, sum or mean, cell size, value scale. "Per cella" (`maxvalue: "auto"`) shows every trend but heights
  cannot be compared between cells; "Comune" compares amounts. The panel says which one is on.
- Look (buttons, combinable; default: area and an end dot): moving average (`SMOOTH`, the engine's mean of a year and its
  two neighbours, first and last year untouched), rounded line (`SPLINE`), `AREA`, `FADE`, a dot per year, `LASTARROW`
  instead of the end dot. The engine fades only the area of a straight line, so `FADE` needs `AREA` and no `SPLINE`; the
  panel disables it otherwise. The tooltip's table always holds the unsmoothed values.
- The vertical axis starts at 0 unless the series has negative values.
- Chat: "mostra i feriti per anno"; with the curves on, "aggiungi smooth", "togli l'area", "metti la freccia".
- The generated code and the JSON view hold the theme as drawn: `CHART|SYMBOL|PLOT|…|GRIDSIZE|AGGREGATE`.

## Not covered (phase 2)
One row per year (a year or date column), several series in one cell, polygons, months and quarters.
