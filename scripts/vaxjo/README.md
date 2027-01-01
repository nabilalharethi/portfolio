# Rebuilding the Växjö snapshot

The browser loads three small gzip-compressed JSON files. These are frozen study inputs. Upstream edits will change the result of a new extraction. The displayed counts, named sites, ID lookups and reference tests are specific to this snapshot.

1. In a separate working directory, save the five named queries in queries.json as JSON responses named after each key, for example roadsa.json. The snapshot uses [Overpass](https://overpass.private.coffee/api/interpreter) with the data parameter. Use a local extract or an appropriate instance for repeated work. Check the timestamp, element coverage and any returned remarks before proceeding.
2. Save [SCB’s 2025 population extract](https://geodata.scb.se/geoserver/stat/wfs?service=WFS&request=GetFeature&version=1.0.0&typeName=stat:befolkning_1km_2025&outputFormat=application%2Fjson&srsName=EPSG:3006&bbox=480000,6296000,495000,6311000,EPSG:3006) as pop.json. Keep the published cell identifiers and total population field. No individual addresses are used.
3. Save [Copernicus GLO-30 N56 E014](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N56_00_E014_00_DEM/Copernicus_DSM_COG_10_N56_00_E014_00_DEM.tif) as terrain.tif.
4. Use Python 3.12 with numpy, scipy, networkx, shapely 2, pyproj and mapbox-earcut. Install the GDAL command line utilities for gdalwarp. Run prepare.py and models.py from the working directory. Review the printed node counts, site snap distances, missing cells and model counts. Copy the three binary files to public/research/walkspan and run the Node tests. Recheck all assumptions before updating a published study.

## Coordinate system and formats

The local axes are east and south in metres. Convert back to SWEREF 99 TM (EPSG 3006) with E = 483000 + x and N = 6309000 − y. The population window is 10 km by 10 km, with a surrounding 400 m routing buffer. Roads with access restrictions or excluded types are filtered out, and the largest connected component is retained. The model uses bidirectional walking, ignoring traffic signals and individual barriers. Selected chains of two-edge junctions are contracted while retaining path lengths.

- vaxjo.bin contains flat node coordinates, links with endpoints, length in decimetres and display class, source points snapped to graph nodes, population cells and terrain cover. Each cell has x, y, total, central node and an array of equally weighted sample nodes. Samples follow mapped residential land, residential building centres or local-street nodes. They are proxies for where people live.
- buildings.bin holds projected centre, height in decimetres, landmark flag, footprint vertices, ring offsets and roof triangles. Retained footprints are at least 27 m². Height tags take priority, then levels × 3.1 m. Without either, the model uses area, building class, location and a deterministic variation. Landmark details have illustrative overrides.
- relief.bin is a north-up grid of 270 × 270 smoothed decimetre samples. To reduce canopy and roof artifacts we applied a local 20th percentile and Gaussian filter. The result is a visual approximation of the ground, not a bare-earth survey.

## Data notices

The OpenStreetMap extracts and adapted databases vaxjo.bin and buildings.bin are available under the [Open Database Licence 1.0](https://opendatacommons.org/licenses/odbl/1-0/), © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Source: Statistics Sweden, 31 December 2025 population grid, [CC0](https://www.scb.se/om-scb/om-scb.se-och-anvandningsvillkor/). OSM snapshots are from 1 January 2027. The raw Overpass responses are excluded to avoid redistributing unnecessary tags.

Elevation data in relief.bin were produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The licensors and bodies responsible for the Copernicus programme have no liability for use of these data. See the [Copernicus DEM data and licence](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM).
