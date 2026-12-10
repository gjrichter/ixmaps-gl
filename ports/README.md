# ixmaps-gl — ports

Maps ported to, or built directly on, **ixmaps-gl**. Many are real-world pages originally written for the
SVG-based ixmaps framework and run here with only the `<script>` tag swapped: they are the compatibility
test-bed for the engine. Each link opens the live page at [gl.ixmaps.com](https://gl.ixmaps.com/ports/).

> Pages load their data remotely (CDN, S3, open-data portals); a few depend on third-party services
> that may change or go offline.

## Contents

[Europe's regions](#europes-regions--gdp-per-inhabitant) ·
[Central Italy reconstruction](#central-italy--reconstruction-mude) ·
[Global change](#global-human-settlement-layer-ghs) ·
[Flows and migration](#flows-and-migration) ·
[Cities and mobility](#cities-and-mobility) ·
[Italy](#italy) ·
[Reference](#reference-and-technique-pages)

---

## Europe's regions — GDP per inhabitant

One dataset (NUTS2 GDP in PPS, 2013–2023) mapped twenty-one ways: choropleth, bivariate, cartograms, hexagon
tiles, arrows, curves and sparklines. Open the [gallery page](https://gl.ixmaps.com/ports/EU_NUTS2_GDP/gallery.html) for the guided tour.

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_bivariate.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_bivariate.jpg" width="100%" alt=""><br><sub><b>Level and Change</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_bivariate_hexgrid.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_bivariate_hexgrid.jpg" width="100%" alt=""><br><sub><b>Bivariate Hexagon Tiles</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_cartogram.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_cartogram.jpg" width="100%" alt=""><br><sub><b>GDP Cartogram</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_cartogram_hexagons.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_cartogram_hexagons.jpg" width="100%" alt=""><br><sub><b>GDP Hexagon Cartogram</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_change.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_change.jpg" width="100%" alt=""><br><sub><b>Ten Years of Change</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_change_arrows.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_change_arrows.jpg" width="100%" alt=""><br><sub><b>Change by Arrows</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_change_countries.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_change_countries.jpg" width="100%" alt=""><br><sub><b>Change by Country</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_change_curves.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_change_curves.jpg" width="100%" alt=""><br><sub><b>Change by Curves</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_change_hexgrid.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_change_hexgrid.jpg" width="100%" alt=""><br><sub><b>Change Hexagon Tiles</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_change_hexgrid_population.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_change_hexgrid_population.jpg" width="100%" alt=""><br><sub><b>Change Population Tiles</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_change_hexgrid_sparklines.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_change_hexgrid_sparklines.jpg" width="100%" alt=""><br><sub><b>Trend Hexagon Tiles</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_change_sparklines.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_change_sparklines.jpg" width="100%" alt=""><br><sub><b>Change by Sparklines</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_change_sparklines_plot.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_change_sparklines_plot.jpg" width="100%" alt=""><br><sub><b>Change by Sparklines (PLOT)</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_hexgrid.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_hexgrid.jpg" width="100%" alt=""><br><sub><b>GDP Hexagon Tiles</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_hexgrid_population.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_hexgrid_population.jpg" width="100%" alt=""><br><sub><b>Population Hexagon Tiles</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_hexgrid_population_arrows.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_hexgrid_population_arrows.jpg" width="100%" alt=""><br><sub><b>Population Tiles and Arrows</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_hexgrid_population_arrows_colored.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_hexgrid_population_arrows_colored.jpg" width="100%" alt=""><br><sub><b>Population Tiles, Coloured Arrows</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_hexgrid_population_sparklines.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_hexgrid_population_sparklines.jpg" width="100%" alt=""><br><sub><b>Population Tiles and Trends</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_level_change_arrows.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_level_change_arrows.jpg" width="100%" alt=""><br><sub><b>Level and Change Arrows</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_level_change_sparklines.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_level_change_sparklines.jpg" width="100%" alt=""><br><sub><b>Level and Change Sparklines</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EU_NUTS2_GDP/europe_nuts2_gdp_pps_minimal.html"><img src="EU_NUTS2_GDP/thumbs/europe_nuts2_gdp_pps_minimal.jpg" width="100%" alt=""><br><sub><b>Regional GDP Minimal</b></sub></a></td></tr>
</table>

## Central Italy — reconstruction (MUDE)

Building-permit projects and contributions for the 2016 earthquake area, as grids, 3D columns and per-building-type squares.

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/MUDE/mude_centro_italia_contributi_gl.html"><img src="MUDE/mude_centro_italia_contributi_gl.png" width="100%" alt=""><br><sub><b>MUDE Centro Italia – contributi (ixmaps-gl)</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/MUDE/mude_centro_italia_progetti_gl.html"><img src="MUDE/mude_centro_italia_progetti_gl.png" width="100%" alt=""><br><sub><b>MUDE Centro Italia – progetti (ixmaps-gl)</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/MUDE/mude_centro_italia_progetti_gl_multigrid.html"><img src="MUDE/mude_centro_italia_progetti_gl_multigrid.png" width="100%" alt=""><br><sub><b>MUDE Centro Italia – progetti (ixmaps-gl)</b></sub></a></td></tr>
</table>

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/MUDE/mude_centro_italia_contributi_gl_3d.html"><img src="thumbs/MUDE_mude_centro_italia_contributi_gl_3d.jpg" width="100%" alt=""><br><sub><b>MUDE Centro Italia – contributi in 3D (ixmaps-gl)</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/MUDE/mude_centro_italia_edificio_contributi_gl.html"><img src="thumbs/MUDE_mude_centro_italia_edificio_contributi_gl.jpg" width="100%" alt=""><br><sub><b>MUDE Centro Italia – contributi per tipo di edificio (ixmaps-gl)</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/MUDE/mude_centro_italia_edificio_gl_multigrid.html"><img src="thumbs/MUDE_mude_centro_italia_edificio_gl_multigrid.jpg" width="100%" alt=""><br><sub><b>MUDE Centro Italia – progetti per tipo di edificio (ixmaps-gl)</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/MUDE/mude_centro_italia_edificio_importo_gl_multigrid.html"><img src="thumbs/MUDE_mude_centro_italia_edificio_importo_gl_multigrid.jpg" width="100%" alt=""><br><sub><b>MUDE Centro Italia – progetti per tipo di edificio, quadrati per importo (ixmaps-gl)</b></sub></a></td><td></td><td></td></tr>
</table>


## Global Human Settlement Layer (GHS)

Urban centres, emissions and hazards worldwide, drawn with glow, labels and aggregation.

**GHS (2015 data)**
<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS/climate_temp_change.html"><img src="thumbs/GHS_climate_temp_change.jpg" width="100%" alt=""><br><sub><b>Temperature change in urban centres</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS/co2_emission_sectors.html"><img src="thumbs/GHS_co2_emission_sectors.jpg" width="100%" alt=""><br><sub><b>CO2 emissions by sector 1975–2012</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS/global_warming_labels.html"><img src="thumbs/GHS_global_warming_labels.jpg" width="100%" alt=""><br><sub><b>Global Warming — temperature labels</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS/global_warming_population.html"><img src="thumbs/GHS_global_warming_population.jpg" width="100%" alt=""><br><sub><b>Global Warming — urban centres by population</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS/hazard_risks.html"><img src="thumbs/GHS_hazard_risks.jpg" width="100%" alt=""><br><sub><b>Hazard risks in urban centres</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS/pm25_emission_sectors.html"><img src="thumbs/GHS_pm25_emission_sectors.jpg" width="100%" alt=""><br><sub><b>PM2.5 emissions by sector 1975–2012</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS/pm25_glow_labels.html"><img src="thumbs/GHS_pm25_glow_labels.jpg" width="100%" alt=""><br><sub><b>PM2.5 concentration — glow and labels</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS/pm25_glow_labels_aggregated.html"><img src="thumbs/GHS_pm25_glow_labels_aggregated.jpg" width="100%" alt=""><br><sub><b>PM2.5 concentration — glow and aggregated labels</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS/urban_expansion.html"><img src="thumbs/GHS_urban_expansion.jpg" width="100%" alt=""><br><sub><b>Urban expansion</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS/where_people_live_equal_earth.html"><img src="thumbs/GHS_where_people_live_equal_earth.jpg" width="100%" alt=""><br><sub><b>Where People Live (in urban areas) — Equal Earth</b></sub></a></td><td></td><td></td></tr>
</table>


**GHS 2024**
<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS_2024/co2_emission_sectors.html"><img src="thumbs/GHS_2024_co2_emission_sectors.jpg" width="100%" alt=""><br><sub><b>CO2 emissions by sector 1975–2024</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS_2024/demo_blurr_and_text_GHS_orthographic.html"><img src="thumbs/GHS_2024_demo_blurr_and_text_GHS_orthographic.jpg" width="100%" alt=""><br><sub><b>iXMaps example - Multilayer Map - blurr color and text</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS_2024/ghs2024_sidebar.html"><img src="thumbs/GHS_2024_ghs2024_sidebar.jpg" width="100%" alt=""><br><sub><b>GHS Urban Centres 2024 — thematic explorer</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS_2024/ghs2024_sidebar_halfaqua.html"><img src="thumbs/GHS_2024_ghs2024_sidebar_halfaqua.jpg" width="100%" alt=""><br><sub><b>GHS Urban Centres 2024 — thematic explorer (half aqua glass)</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS_2024/ghs2024_sidebar_neutral.html"><img src="thumbs/GHS_2024_ghs2024_sidebar_neutral.jpg" width="100%" alt=""><br><sub><b>GHS Urban Centres 2024 — thematic explorer (neutral glass)</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS_2024/hazard_exposure.html"><img src="thumbs/GHS_2024_hazard_exposure.jpg" width="100%" alt=""><br><sub><b>Population exposed to hazards</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS_2024/pm25_concentration.html"><img src="thumbs/GHS_2024_pm25_concentration.jpg" width="100%" alt=""><br><sub><b>PM2.5 concentration 2020 — glow and labels</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS_2024/pm25_emission_sectors.html"><img src="thumbs/GHS_2024_pm25_emission_sectors.jpg" width="100%" alt=""><br><sub><b>PM2.5 emissions by sector 1975–2024</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS_2024/pm25_emissions.html"><img src="thumbs/GHS_2024_pm25_emissions.jpg" width="100%" alt=""><br><sub><b>PM2.5 emissions 2024 — glow and labels</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS_2024/urban_expansion.html"><img src="thumbs/GHS_2024_urban_expansion.jpg" width="100%" alt=""><br><sub><b>Urban expansion 1975–2025</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/GHS_2024/where_people_live.html"><img src="thumbs/GHS_2024_where_people_live.jpg" width="100%" alt=""><br><sub><b>Where People Live (in urban areas) — 2025</b></sub></a></td><td></td></tr>
</table>


## Flows and migration

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/index_embed_migration%20-%20UNHCR%20-%202023%20-%20test%20tooltip_to_action.html"><img src="thumbs/index_embed_migration_UNHCR_2023_test_tooltip_to_action.jpg" width="100%" alt=""><br><sub><b>migration - UNHCR - 2023 - test tooltip to action</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/index_embed_migration%20-%20UNHCR%20-%20year%20slider.html"><img src="thumbs/index_embed_migration_UNHCR_year_slider.jpg" width="100%" alt=""><br><sub><b>migration - UNHCR - year slider</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/index_embed_migration%20-%20UNHCR%20-%20year%20slider_equalearth.html"><img src="thumbs/index_embed_migration_UNHCR_year_slider_equalearth.jpg" width="100%" alt=""><br><sub><b>migration - UNHCR - year slider equalearth</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/index_embed_migration%20-%20UNHCR%20-%20year%20slider_globe.html"><img src="thumbs/index_embed_migration_UNHCR_year_slider_globe.jpg" width="100%" alt=""><br><sub><b>migration - UNHCR - year slider globe</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/index_embed_migration%20-%20Zeit%20online%20data%20-%202015-2020%20-%20click2filter%20-%20equalearth.html"><img src="thumbs/index_embed_migration_Zeit_online_data_2015_2020_click2filter_equalearth.jpg" width="100%" alt=""><br><sub><b>migration - Zeit online data - 2015-2020 - click2filter - equalearth</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/index_embed_migration%20-%20Zeit%20online%20data%20-%202015-2020%20-%20click2filter.html"><img src="thumbs/index_embed_migration_Zeit_online_data_2015_2020_click2filter.jpg" width="100%" alt=""><br><sub><b>migration - Zeit online data - 2015-2020 - click2filter</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/mechanical_goods_flows.html"><img src="thumbs/mechanical_goods_flows.jpg" width="100%" alt=""><br><sub><b>{{MAP_TITLE}}</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/mechanical_goods_flows_pies_globe.html"><img src="thumbs/mechanical_goods_flows_pies_globe.jpg" width="100%" alt=""><br><sub><b>International Flows of Mechanical Goods</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/uk_commuter.html"><img src="thumbs/uk_commuter.jpg" width="100%" alt=""><br><sub><b>UK Commuters</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/zeit_migration_2015_2020_deckgl_clone.html"><img src="thumbs/zeit_migration_2015_2020_deckgl_clone.jpg" width="100%" alt=""><br><sub><b>Migration 2015-2020 - MapLibre + deck.gl (no ixmaps)</b></sub></a></td><td></td><td></td></tr>
</table>

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Vectors/ixmap_region_migration_flows.html"><img src="thumbs/Vectors_ixmap_region_migration_flows.jpg" width="100%" alt=""><br><sub><b>Italy — Inter-regional migration flows 2025</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Vectors/london_trip_explorer_dark_vector.html"><img src="thumbs/Vectors_london_trip_explorer_dark_vector.jpg" width="100%" alt=""><br><sub><b>iXmaps · BikeSharing London</b></sub></a></td><td></td></tr>
</table>

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/ISTAT_pendolari_2011/index_pendolari_2011_arcs_pies.html"><img src="thumbs/ISTAT_pendolari_2011_index_pendolari_2011_arcs_pies.jpg" width="100%" alt=""><br><sub><b>pendolari 2011 arcs pies</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/ISTAT_pendolari_2011/index_pendolari_2011_arcs_saldo_sum.html"><img src="thumbs/ISTAT_pendolari_2011_index_pendolari_2011_arcs_saldo_sum.jpg" width="100%" alt=""><br><sub><b>pendolari 2011 arcs saldo sum</b></sub></a></td><td></td></tr>
</table>


## Cities and mobility

**NYC 311**
<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/NYC_311/by_status.html"><img src="thumbs/NYC_311_by_status.jpg" width="100%" alt=""><br><sub><b>NYC 311 complaints by status (pies)</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/NYC_311/by_status_symbols.html"><img src="thumbs/NYC_311_by_status_symbols.jpg" width="100%" alt=""><br><sub><b>NYC 311 complaints by status (symbols)</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/NYC_311/facets.html"><img src="thumbs/NYC_311_facets.jpg" width="100%" alt=""><br><sub><b>NYC 311 calls by complaint type — facets</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/NYC_311/facets_complaints_time.html"><img src="thumbs/NYC_311_facets_complaints_time.jpg" width="100%" alt=""><br><sub><b>NYC 311 complaints by type — time scope</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/NYC_311/facets_status.html"><img src="thumbs/NYC_311_facets_status.jpg" width="100%" alt=""><br><sub><b>NYC 311 complaints by status — facets</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/NYC_311/facets_status_time.html"><img src="thumbs/NYC_311_facets_status_time.jpg" width="100%" alt=""><br><sub><b>NYC 311 complaints by status — time scope</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/NYC_311/index.html"><img src="thumbs/NYC_311_index.jpg" width="100%" alt=""><br><sub><b>NYC 311 calls by complaint type</b></sub></a></td><td></td><td></td></tr>
</table>

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/NYC_vector.html"><img src="thumbs/NYC_vector.jpg" width="100%" alt=""><br><sub><b>iXMaps · NYC Bike Sharing</b></sub></a></td><td></td><td></td></tr>
</table>


**Madrid trees** — [Madrid trees (ixmaps-gl)](https://gl.ixmaps.com/ports/Madrid/index_madrid_trees_gl.html) · [story version](https://gl.ixmaps.com/ports/Madrid_II/index.html)

**Airbnb**
<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/AirBnB/index_embed_airbnb_listings_all_hosts.html"><img src="thumbs/AirBnB_index_embed_airbnb_listings_all_hosts.jpg" width="100%" alt=""><br><sub><b>Airbnb listings by host - cities selector with facets</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/AirBnB/index_embed_airbnb_listings_all_waffle.html"><img src="thumbs/AirBnB_index_embed_airbnb_listings_all_waffle.jpg" width="100%" alt=""><br><sub><b>Airbnb listings waffle - cities selector</b></sub></a></td><td></td></tr>
</table>


**Live and moving symbols**
<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Symbols/index_embed_City_Moving_3_symbols_max_color_II_symbol.html"><img src="thumbs/Symbols_index_embed_City_Moving_3_symbols_max_color_II_symbol.jpg" width="100%" alt=""><br><sub><b>City Moving 3 symbols max color II symbol</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Symbols/index_embed_GTFS_RT_Bari_Bus_Moving.html"><img src="thumbs/Symbols_index_embed_GTFS_RT_Bari_Bus_Moving.jpg" width="100%" alt=""><br><sub><b>iXMaps - Bari bus in movimento</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Symbols/index_embed_TELRAAM_snapshot_Symbols_speed_refresh.html"><img src="thumbs/Symbols_index_embed_TELRAAM_snapshot_Symbols_speed_refresh.jpg" width="100%" alt=""><br><sub><b>TELRAAM snapshot Symbols speed refresh</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Symbols/index_embed_isochrones_milano.html"><img src="thumbs/Symbols_index_embed_isochrones_milano.jpg" width="100%" alt=""><br><sub><b>isochrones milano</b></sub></a></td><td></td><td></td></tr>
</table>


**Palermo and Milano**
<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/index_Milano_abusi_parcheggi_all_sequence_AB_strade.html"><img src="thumbs/index_Milano_abusi_parcheggi_all_sequence_AB_strade.jpg" width="100%" alt=""><br><sub><b>Milano abusi parcheggi all sequence AB strade</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/palermo_accidents_2023_grid_light.html"><img src="thumbs/palermo_accidents_2023_grid_light.jpg" width="100%" alt=""><br><sub><b>Sinistri stradali Palermo 2023</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/palermo_incidenti_index_2018_remake.html"><img src="thumbs/palermo_incidenti_index_2018_remake.jpg" width="100%" alt=""><br><sub><b>Palermo Incidenti 2018</b></sub></a></td></tr>
</table>

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/prezzi_carburanti/prezzi_carburanti.html"><img src="thumbs/prezzi_carburanti_prezzi_carburanti.jpg" width="100%" alt=""><br><sub><b>Data Viz Italia - Prezzi Carburanti</b></sub></a></td><td></td><td></td></tr>
</table>


## Italy

**Referendum 2026**
<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/ReferendumPeaks/referendum-peaks-2026-reg-perc.html"><img src="thumbs/ReferendumPeaks_referendum_peaks_2026_reg_perc.jpg" width="100%" alt=""><br><sub><b>Referendum 22 marzo 2026 – Vincitore e percentuale per comune</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/ReferendumPeaks/referendum-peaks-2026-reg-percent.html"><img src="thumbs/ReferendumPeaks_referendum_peaks_2026_reg_percent.jpg" width="100%" alt=""><br><sub><b>Referendum 22 marzo 2026 – Vincitore e scarto in punti percentuali per comune</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/ReferendumPeaks/referendum-peaks-2026-reg.html"><img src="thumbs/ReferendumPeaks_referendum_peaks_2026_reg.jpg" width="100%" alt=""><br><sub><b>Referendum 22 marzo 2026 – Vincitore e voti in più per comune</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/ReferendumPeaks/referendum-peaks-2026-reg_local.html"><img src="thumbs/ReferendumPeaks_referendum_peaks_2026_reg_local.jpg" width="100%" alt=""><br><sub><b>Referendum 22 marzo 2026 – Vincitore e voti in più per comune</b></sub></a></td><td></td><td></td></tr>
</table>


**Fires, heat and hazards**
<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/incendi_attivi_effis_kde_regioni.html"><img src="thumbs/incendi_attivi_effis_kde_regioni.jpg" width="100%" alt=""><br><sub><b>Incendi Italia — EFFIS filtrato + KDE</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/index_embed_Terre_Percorse_dal_fuoco_2010_2022_comuni_commisariati_EFFIS_7d_KDE.html"><img src="thumbs/index_embed_Terre_Percorse_dal_fuoco_2010_2022_comuni_commisariati_EFFIS_7d_KDE.jpg" width="100%" alt=""><br><sub><b>Terre Percorse dal fuoco 2010 2022 comuni commisariati EFFIS 7d KDE</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/terre_percorse_dal_fuoco_terrain_gray.html"><img src="thumbs/terre_percorse_dal_fuoco_terrain_gray.jpg" width="100%" alt=""><br><sub><b>Terre percorse dal fuoco 2010-2025 - Sicilia - draped on terrain (grey basemap)</b></sub></a></td></tr>
</table>
- [PAI - frane e alluvioni - draped on terrain (grey basemap)](https://gl.ixmaps.com/ports/PAI_terrain_gray.html)
<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/temperature_wbgt_kde/temperature_attuali_wbgt_kde.html"><img src="thumbs/temperature_wbgt_kde_temperature_attuali_wbgt_kde.jpg" width="100%" alt=""><br><sub><b>Data Viz Italia - WBGT Stress Termico + KDE</b></sub></a></td><td></td><td></td></tr>
</table>


**Public data**
<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/index_embed_Immobili_Demaniali_aggregate.html"><img src="thumbs/index_embed_Immobili_Demaniali_aggregate.jpg" width="100%" alt=""><br><sub><b>beni immobili della Pubblica Amministrazione italiana al 2019</b></sub></a></td><td></td><td></td></tr>
</table>

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/PNRR/index_embed_Open_Data_PNRR_Dati_Universo_REGIS_13.html"><img src="thumbs/PNRR_index_embed_Open_Data_PNRR_Dati_Universo_REGIS_13.jpg" width="100%" alt=""><br><sub><b>Dati aperti PNRR: la mappa per esplorarli</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/PNRR/index_embed_Open_Data_PNRR_Dati_Universo_REGIS_9.html"><img src="thumbs/PNRR_index_embed_Open_Data_PNRR_Dati_Universo_REGIS_9.jpg" width="100%" alt=""><br><sub><b>Dati aperti PNRR: la mappa per esplorarli</b></sub></a></td><td></td></tr>
</table>

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Sicilia/Sicilia_Rifiuti_OnePage/index.html"><img src="thumbs/Sicilia_Sicilia_Rifiuti_OnePage_index.jpg" width="100%" alt=""><br><sub><b>Raccolta differenziata in Sicilia 2020–2024 · ixmaps</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Sicilia/Sicilia_Rifiuti_OnePage/index_full.html"><img src="thumbs/Sicilia_Sicilia_Rifiuti_OnePage_index_full.jpg" width="100%" alt=""><br><sub><b>Raccolta differenziata in Sicilia 2010–2024 · ixmaps</b></sub></a></td><td></td></tr>
</table>

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Stories/Demografia_Previsioni_flat_overlay_v3.html"><img src="thumbs/Stories_Demografia_Previsioni_flat_overlay_v3.jpg" width="100%" alt=""><br><sub><b>ISTAT &mdash; Previsioni Demografiche Comunali 2020/2030</b></sub></a></td><td></td><td></td></tr>
</table>

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/OSM%20Overpass/index_embed_Incide_di_fragilita_new_colors_2021.html"><img src="thumbs/OSM_Overpass_index_embed_Incide_di_fragilita_new_colors_2021.jpg" width="100%" alt=""><br><sub><b>Data Viz Italia - City Info OSM</b></sub></a></td><td></td><td></td></tr>
</table>


**Borghi e Territori in Rete** — see its [own README](borghi_e_territori_in_rete/README.md)

**Census and camera paths** — scripted camera moves over the 2016 earthquake crater and Palermo
<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/camera_path/censimenti_2011_2021_metodo_di_confronto.html"><img src="thumbs/camera_path_censimenti_2011_2021_metodo_di_confronto.jpg" width="100%" alt=""><br><sub><b>Metodo di Confronto Censimenti</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/camera_path/cratere_2023.html"><img src="thumbs/camera_path_cratere_2023.jpg" width="100%" alt=""><br><sub><b>Data Viz Italia - Censimenti 2011-2023 - cratere sisma 2016</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/camera_path/cratere_fabbisogni_3d.html"><img src="thumbs/camera_path_cratere_fabbisogni_3d.jpg" width="100%" alt=""><br><sub><b>Fragilità e fabbisogni – 11 comuni dell'Appennino centrale, terreno 3D</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/camera_path/cratere_fabbisogni_3d_liberty.html"><img src="thumbs/camera_path_cratere_fabbisogni_3d_liberty.jpg" width="100%" alt=""><br><sub><b>Fragilità e fabbisogni – 11 comuni dell'Appennino centrale, terreno 3D (Liberty)</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/camera_path/cratere_fabbisogni_3d_liberty_bw.html"><img src="thumbs/camera_path_cratere_fabbisogni_3d_liberty_bw.jpg" width="100%" alt=""><br><sub><b>Fragilità e fabbisogni – 11 comuni dell'Appennino centrale, terreno 3D (Liberty, B/N)</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/camera_path/cratere_temi.html"><img src="thumbs/camera_path_cratere_temi.jpg" width="100%" alt=""><br><sub><b>Data Viz Italia - Censimenti 2011-2021 - cratere sisma 2016, temi</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/camera_path/cratere_temi_2023.html"><img src="thumbs/camera_path_cratere_temi_2023.jpg" width="100%" alt=""><br><sub><b>Data Viz Italia - Censimenti 2011-2023 - cratere sisma 2016, temi</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/camera_path/cratere_temi_3d.html"><img src="thumbs/camera_path_cratere_temi_3d.jpg" width="100%" alt=""><br><sub><b>Data Viz Italia - Censimenti 2011-2021 - cratere sisma 2016, temi, terreno 3D</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/camera_path/index.html"><img src="thumbs/camera_path_index.jpg" width="100%" alt=""><br><sub><b>Data Viz Italia - Censimenti 2011-2021 - cratere sisma 2016</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/camera_path/palermo.html"><img src="thumbs/camera_path_palermo.jpg" width="100%" alt=""><br><sub><b>Data Viz Italia - Censimenti 2011-2021 - Palermo</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/camera_path/palermo_2023.html"><img src="thumbs/camera_path_palermo_2023.jpg" width="100%" alt=""><br><sub><b>Data Viz Italia - Censimenti 2011-2023 - Palermo</b></sub></a></td><td></td></tr>
</table>


## Reference and technique pages

Small pages that each demonstrate one feature: KDE, hexbin, MapLibre heatmap, remote tiles and
Parquet, WMS, functions in config, INFOBUBBLE.

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Reference/hexbin.html"><img src="thumbs/Reference_hexbin.jpg" width="100%" alt=""><br><sub><b>hexbin</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Reference/hexbin_circle_gl.html"><img src="thumbs/Reference_hexbin_circle_gl.jpg" width="100%" alt=""><br><sub><b>hexbin circle gl</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Reference/hexbin_gl.html"><img src="thumbs/Reference_hexbin_gl.jpg" width="100%" alt=""><br><sub><b>hexbin gl</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Reference/kde_fires_gl.html"><img src="thumbs/Reference_kde_fires_gl.jpg" width="100%" alt=""><br><sub><b>KDE of the active fires (ixmaps-gl .type("KDE"))</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Reference/maplibre_heatmap_reference.html"><img src="thumbs/Reference_maplibre_heatmap_reference.jpg" width="100%" alt=""><br><sub><b>Create a heatmap layer (reference copy for the MLHEATMAP comparison)</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Reference/mlheatmap_earthquakes_gl.html"><img src="thumbs/Reference_mlheatmap_earthquakes_gl.jpg" width="100%" alt=""><br><sub><b>MLHEATMAP — MapLibre's native heatmap layer (ixmaps-gl .type("MLHEATMAP"))</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Reference/reuse_shapes_linecolor_linewidth.html"><img src="thumbs/Reference_reuse_shapes_linecolor_linewidth.jpg" width="100%" alt=""><br><sub><b>reuse shapes linecolor linewidth</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Reference/venice_airbnb_density_flat.html"><img src="thumbs/Reference_venice_airbnb_density_flat.jpg" width="100%" alt=""><br><sub><b>AirBnB Venezia - densità</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Reference/venice_airbnb_density_gl.html"><img src="thumbs/Reference_venice_airbnb_density_gl.jpg" width="100%" alt=""><br><sub><b>AirBnB Venezia - densità</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/Reference/ixmap_interactive_legend_gl.html"><img src="thumbs/Reference_ixmap_interactive_legend_gl.jpg" width="100%" alt=""><br><sub><b>World GDP per Capita — Interactive Classification Map (ixmaps-gl)</b></sub></a></td><td></td><td></td></tr>
</table>

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/config_with_functions/ixmap_colorscheme_by_function_lighting.html"><img src="thumbs/config_with_functions_ixmap_colorscheme_by_function_lighting.jpg" width="100%" alt=""><br><sub><b>Colorscheme by function — street-lamp technology</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/config_with_functions/sf_street_trees.html"><img src="thumbs/config_with_functions_sf_street_trees.jpg" width="100%" alt=""><br><sub><b>San Francisco Street Trees</b></sub></a></td><td></td></tr>
</table>

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/WMS/riparian_wms_europa.html"><img src="thumbs/WMS_riparian_wms_europa.jpg" width="100%" alt=""><br><sub><b>Copernicus Urban Atlas — WMS overlay (Milano)</b></sub></a></td><td></td><td></td></tr>
</table>

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/index_embed_France_2022_first_round_dark_calc_area.html"><img src="thumbs/index_embed_France_2022_first_round_dark_calc_area.jpg" width="100%" alt=""><br><sub><b>France 2022 first round dark calc area</b></sub></a></td><td></td><td></td></tr>
</table>
- [EU temperatures nuts 3 grid](https://gl.ixmaps.com/ports/EU_nuts/index_EU_temperatures_nuts_3_grid.html)
<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EUBUCCO_pmtiles.html"><img src="thumbs/EUBUCCO_pmtiles.jpg" width="100%" alt=""><br><sub><b>EUBUCCO Buildings - remote pmtiles by bbox</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EUBUCCO_pmtiles_fgb.html"><img src="thumbs/EUBUCCO_pmtiles_fgb.jpg" width="100%" alt=""><br><sub><b>EUBUCCO Buildings - remote pmtiles by bbox</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/EUBUCCO_remote_parquet.html"><img src="thumbs/EUBUCCO_remote_parquet.jpg" width="100%" alt=""><br><sub><b>EUBUCCO Emilia-Romagna - remote parquet by bbox</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/demo_blurr_and_text_GHS_orthographic.html"><img src="thumbs/demo_blurr_and_text_GHS_orthographic.jpg" width="100%" alt=""><br><sub><b>iXMaps example - Multilayer Map - blurr color and text</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/demo_blurr_and_text_GHS_orthographic_flat.html"><img src="thumbs/demo_blurr_and_text_GHS_orthographic_flat.jpg" width="100%" alt=""><br><sub><b>iXMaps example - Multilayer Map - blurr color and text</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/demo_simple_flatgeobuf_partial.html"><img src="thumbs/demo_simple_flatgeobuf_partial.jpg" width="100%" alt=""><br><sub><b>flatgeobuf and partial loading</b></sub></a></td></tr>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/europe_ev_market_map.html"><img src="thumbs/europe_ev_market_map.jpg" width="100%" alt=""><br><sub><b>Europe EV Market Share Map, 2015-2024</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/europe_ev_market_map_globe.html"><img src="thumbs/europe_ev_market_map_globe.jpg" width="100%" alt=""><br><sub><b>Europe EV Market Share Map, 2015-2024</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/infobubble_categorical.html"><img src="thumbs/infobubble_categorical.jpg" width="100%" alt=""><br><sub><b>INFOBUBBLE · CATEGORICAL</b></sub></a></td></tr>
</table>

<table>
<tr><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/World%20Dataviz%20Prize%202023/index_Freedom_Governance_Flowers.html"><img src="thumbs/World_Dataviz_Prize_2023_index_Freedom_Governance_Flowers.jpg" width="100%" alt=""><br><sub><b>Freedom Governance Flowers</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/World%20Dataviz%20Prize%202023/index_multi_variant_flowers_sized_grid_IV.html"><img src="thumbs/World_Dataviz_Prize_2023_index_multi_variant_flowers_sized_grid_IV.jpg" width="100%" alt=""><br><sub><b>multi variant flowers sized grid IV</b></sub></a></td><td width="33%" valign="top"><a href="https://gl.ixmaps.com/ports/World%20Dataviz%20Prize%202023/index_world_happyness_detail_flowers.html"><img src="thumbs/World_Dataviz_Prize_2023_index_world_happyness_detail_flowers.jpg" width="100%" alt=""><br><sub><b>world happyness detail flowers</b></sub></a></td></tr>
</table>


---

Thumbnails live next to the pages (`thumbs/`, `*.png`). Back to the [main README](../README.md).
