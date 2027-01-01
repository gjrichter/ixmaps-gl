// Yearly series in a table with one column per year: recognition and the grid-curve theme. No DOM; design: SPEC-series.md
(function (root) {
  'use strict';
  var YEAR = /(^|\D)(19\d\d|20\d\d|2100)(?!\d)/g;
  var MEAN_NAMES = /(^|[^a-z])(perc|percent\w*|pct|tasso|tassi|rate|ratio|media|medio|mean|avg|average|indice|index|densit\w*|density|quota|share)([^a-z]|$)|%/i;
  var MIN_YEARS = 3, CHECK_ROWS = 200, TOTAL_ROWS = 5000;

  // { year, key } of a column name with exactly one year in it, else null
  function yearOf(name) {
    var found = [], text = String(name), m;
    YEAR.lastIndex = 0;
    while ((m = YEAR.exec(text))) found.push({ year: +m[2], at: m.index + m[1].length });
    if (found.length !== 1) return null;
    var at = found[0].at;
    return { year: found[0].year, key: text.slice(0, at) + '#' + text.slice(at + 4) };
  }

  function labelOf(key) {
    var words = key.replace('#', ' ').split(/[\s_.\-]+/).filter(Boolean);
    var long = words.filter(function (w) { return w.length > 1; });
    return (long.length ? long : words).join(' ') || 'valori';
  }

  function isEmpty(v) { return v == null || String(v).trim() === ''; }

  function mostlyNumbers(rows, name) {
    var filled = 0, numbers = 0;
    for (var i = 0; i < rows.length && i < CHECK_ROWS; i++) {
      var v = rows[i][name];
      if (isEmpty(v)) continue;
      filled++;
      if (isFinite(Number(v))) numbers++;
    }
    return filled > 0 && numbers / filled >= 0.9;
  }

  // years missing between the first and the last one, at the series' own smallest step (10 for censuses)
  function missingYears(years) {
    var step = Infinity, out = [];
    for (var i = 1; i < years.length; i++) step = Math.min(step, years[i] - years[i - 1]);
    for (var y = years[0]; y < years[years.length - 1]; y += step) if (years.indexOf(y) === -1) out.push(y);
    return out;
  }

  // fields: [{ name, type }], rows: the records → [{ key, label, years, columns, missing, total, negative, mean }]
  function detectSeries(fields, rows) {
    rows = rows || [];
    var groups = new Map();
    (fields || []).forEach(function (f) {
      if (['geo', 'lat', 'lon', 'code'].indexOf(f.type) !== -1) return;
      var y = yearOf(f.name);
      if (!y || !mostlyNumbers(rows, f.name)) return;
      if (!groups.has(y.key)) groups.set(y.key, []);
      groups.get(y.key).push({ year: y.year, name: f.name });
    });
    var step = Math.max(1, Math.ceil(rows.length / TOTAL_ROWS)), out = [];
    groups.forEach(function (cols, key) {
      if (cols.length < MIN_YEARS) return;
      cols.sort(function (a, b) { return a.year - b.year; });
      var total = 0, negative = false;
      for (var i = 0; i < rows.length; i += step) cols.forEach(function (c) {
        var v = isEmpty(rows[i][c.name]) ? NaN : Number(rows[i][c.name]);
        if (!isFinite(v)) return;
        total += v;
        if (v < 0) negative = true;
      });
      var years = cols.map(function (c) { return c.year; });
      out.push({ key: key, label: labelOf(key), years: years, columns: cols.map(function (c) { return c.name; }),
        missing: missingYears(years), total: total, negative: negative, mean: MEAN_NAMES.test(key.replace(/_/g, ' ')) });
    });
    // two series may end up with the same name ("F2004_x", "M2004_x"): then the full pattern tells them apart
    out.forEach(function (s) {
      if (out.some(function (o) { return o !== s && o.label === s.label; })) s.fullLabel = s.key.replace('#', '…');
    });
    out.forEach(function (s) { if (s.fullLabel) { s.label = s.fullLabel; delete s.fullLabel; } });
    return out.sort(function (a, b) { return b.total - a.total; });
  }

  // the series that holds a column, or whose name a text mentions (whole words)
  function findSeries(series, text) {
    var norm = String(text || '').trim().toLowerCase();
    if (!norm) return null;
    var byColumn = series.find(function (s) { return s.key === text || s.columns.indexOf(text) !== -1; });
    if (byColumn) return byColumn;
    var spaced = ' ' + norm.replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ';
    return series.find(function (s) { return spaced.indexOf(' ' + s.label.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ') !== -1; }) || null;
  }

  function period(s) { return s.years[0] + '–' + s.years[s.years.length - 1]; }

  function describe(series) {
    if (!series.length) return '';
    var same = series.every(function (s) { return period(s) === period(series[0]); });
    var text = series.length + (series.length === 1 ? ' serie storica' : ' serie storiche') + (same ? ', ' + period(series[0]) : '') + ': '
      + series.map(function (s) { return s.label + (same ? '' : ' (' + period(s) + ')'); }).join(', ');
    series.forEach(function (s) {
      if (!s.missing.length) return;
      text += '. ' + s.label + ': ' + (s.missing.length > 5 ? 'anni non consecutivi, passi disegnati uguali' : (s.missing.length === 1 ? 'manca il ' : 'mancano ') + s.missing.join(', '));
    });
    return text;
  }

  // how a curve is drawn: any combination, except that the engine fades only the area of a straight line
  var LOOKS = {
    smooth: { label: 'Media mobile', words: ['smooth', 'media mobile', 'lisci'], hint: 'SMOOTH: ogni anno è la media di sé e dei due vicini; il primo e l\'ultimo restano com\'erano. Nel tooltip la tabella ha i valori veri.' },
    spline: { label: 'Curva', words: ['spline', 'morbid', 'arrotond'], hint: 'SPLINE: la linea è arrotondata fra un anno e l\'altro, i valori degli anni non cambiano; fra due anni può sporgere un poco oltre.' },
    area:   { label: 'Area', words: ['area', 'riempimento'], hint: 'AREA: riempie sotto la linea.' },
    fade:   { label: 'Sfumata', words: ['fade', 'sfum'], hint: 'FADE: l\'area sfuma verso lo zero. Solo con Area e senza Curva.' },
    dots:   { label: 'Punti', words: ['punti', 'marcator'], hint: 'Un punto per ogni anno (nessuno dove il valore è 0).' },
    arrow:  { label: 'Freccia', words: ['freccia', 'arrow'], hint: 'LASTARROW: una freccia alla fine della linea al posto del punto finale.' }
  };
  var DEFAULT_LOOK = { smooth: false, spline: false, area: true, fade: false, dots: false, arrow: false };
  function lookUsable(look, name) { return name !== 'fade' || (look.area && !look.spline); }
  // the look a word means ("smooth", "la sfumatura"), else null
  function findLook(text) {
    var norm = String(text || '').trim().toLowerCase();
    return norm ? Object.keys(LOOKS).find(function (k) { return LOOKS[k].words.some(function (w) { return norm.indexOf(w) === 0; }); }) || null : null;
  }

  // o: { method: 'SUM'|'MEAN', scale: 'cell'|'common', gridPx, color, opacity, look: see DEFAULT_LOOK }
  function curvesTheme(s, o) {
    var n = s.columns.length, every = Math.ceil(n / 4), look = Object.assign({}, DEFAULT_LOOK, o.look);
    var style = {
      colorscheme: [o.color],
      values: s.columns,
      label: s.years.map(String),
      xaxis: s.years.map(function (y, i) { return i % every ? ' ' : String(y); }),
      symbols: [look.dots ? 'circle' : 'none'],
      gridwidthpx: o.gridPx,
      scale: 0.9,
      rangescale: 0.9,
      linewidth: Math.round(54 * n / (o.gridPx * 0.9) * 10) / 10,   // engine unit: 1/30 of a year's step; about 1.8 px at every size
      markersize: 1,
      fillopacity: o.opacity,
      boxcolor: '#888888',
      boxopacity: 0.12,
      bordercolor: '#888888'
    };
    if (!s.negative) style.minvalue = 0;
    if (o.scale !== 'common') style.maxvalue = 'auto';
    if (look.dots) style.normalsizevalue = Math.max(1, Math.round(o.gridPx * 0.9 / n / 3 / 2.2 * 10) / 10);   // a marker's radius is step / 3 / this: at most 2.2 px
    var flags = ['LINES'].concat(look.area ? 'AREA' : [], look.fade && lookUsable(look, 'fade') ? 'FADE' : [], look.smooth ? 'SMOOTH' : [], look.spline ? 'SPLINE' : [],
      look.arrow ? 'LASTARROW' : 'LASTPOP');
    return {
      type: 'CHART|SYMBOL|PLOT|' + flags.join('|') + '|BOX|GRIDSIZE|ZEROISVALUE|AGGREGATE|RECT|' + (o.method === 'MEAN' ? 'MEAN' : 'SUM') + '|FIXSIZE|NOLEGEND',
      value: s.columns.join('|'),
      style: style
    };
  }

  root.IXSeries = { detectSeries: detectSeries, findSeries: findSeries, describe: describe, period: period, curvesTheme: curvesTheme,
    LOOKS: LOOKS, DEFAULT_LOOK: DEFAULT_LOOK, lookUsable: lookUsable, findLook: findLook };
})(typeof window !== 'undefined' ? window : globalThis);
