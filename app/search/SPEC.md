# Data search in the Smart Data Loader

A question in plain words ("incidenti stradali a Palermo") becomes a list of files that the loader can open.

## Flow
1. **Plan** (AI): catalogues, search terms in each catalogue's language, country. Unknown catalogues are dropped.
2. **Search**: the catalogues are queried in parallel, only for formats that the loader reads. One failing catalogue
   does not stop the others; it is named in the result.
3. **Rank** (AI): the model answers with candidate *numbers* and a reason. It never supplies a URL, so it cannot invent one.
4. **Test**: the first 256 KB of a file are read and checked: reachable from a browser (CORS), really data (not a web
   page or a ZIP), has records, has a position by the loader's *own* column rules (LAT_NAMES, LON_NAMES, GEO_NAMES).
5. **Choose**: up to 5 cards. A click loads the file through the normal `loadData()`.

If a round finds nothing usable, the AI gets one more round with broader terms: at most 4 AI requests per search.
Without an AI key (or when the AI fails, which is said) the words are searched as they are and ranked by word matches.

## Limits
- A result means "opens and has records", not "answers the question". Only the head of a file is read.
- Binary files (Parquet, GeoPackage, FlatGeobuf) are recognised by signature only; their position is not checked.
- No proxy: a file that forbids other sites is not offered.
- Not covered: general web search, OpenStreetMap, Eurostat / World Bank, joining tables to boundaries, XLSX, ZIP, SHP.
- Sent out: the question goes to the chosen AI provider together with catalogue titles; search terms go to the catalogues.

## Files
- `../ixmaps-loader-search.js`: the dialog, imported on first use (`openDataSearch()` in the loader).
- `pipeline.js`: the flow above, no DOM. `catalogs.js`: the catalogues. `probe.js`: the file test.
- `core/`, `adapters/`: copied from Catalog Lister 3; `core/preview.js` only has three more exports.
