# Walkspan

**Where would another public library help most in Växjö?**

[3D map](https://www.nabil.se/research/walkspan/index.html) · [Cathedral view](https://www.nabil.se/research/walkspan/index.html#v2/1/15/75/reach/none/none/0/C/cathedral) · [Project notes](https://www.nabil.se/projects/walkspan) · [Source ZIP](https://www.nabil.se/Walkspan.zip)

Walkspan is an independent research project by Nabil Al-Harethi. It compares walking access to three public libraries in Växjö with hypothetical additions near twelve schools. No public authority or school has endorsed the proposals.

## See the effect of an assumption

1. Open the map. The initial plan adds one site, with a fifteen-minute limit and a pace of 75 metres per minute.
2. Select **Compare sites** to check the results for all twelve candidates.
3. Switch **Population** from **Distributed** to **Grid centre**. The highest-ranked location changes from Araby to Hov. Both calculations use the same published population counts.
4. Type “Add two sites and reduce the longest walks” and choose **Review changes**. Check or correct the DeepSeek proposal before applying it.
5. Click a street to trace a walk, select a letter to require a location, or choose **Export** for a link, offline report or CSV.

| Population assumption | Leading site | Within 15 min today | With one new site |
| --- | --- | ---: | ---: |
| Distributed | Araby | 23,733 | 32,189 |
| One origin per grid square | Hov | 26,555 | 37,823 |

These are modeled estimates for a study area containing 74,347 residents. The comparison illustrates sensitivity to how a coarse grid is interpreted. It cannot establish which site should actually open.

## Navigate

Choose a preset for the whole area, city centre, a proposed site, the cathedral or Teleborg Castle. Use **City model** to hide access overlays. Drag to pan, scroll or pinch to zoom, and Shift-drag to rotate and tilt. With the map focused, use the arrows to pan, Q and E to rotate, plus and minus to zoom, and Enter to inspect a route. A flat map is available without WebGL 2.

## How the experiment works

- The solver computes shortest paths on 37,083 links between 31,287 points. It checks up to 220 combinations, always comparing against the original three branches. Street lengths determine walking times. Elevation changes the view only.
- Reach maximizes coverage. Mean minimizes the population-weighted average journey. Longest walks minimizes the average for the worst-served tenth of residents. Ties use reach, mean, longest walks and then site codes.
- The 2025 population grid is filtered to squares with at least 100 residents in the study window. The distributed assumption uses 2,416 sample points with evidence of housing or local streets. Each square’s reported count is split equally across its samples. The centre model uses a single nearby street node. Origins and entrances are estimates. Routes ignore grade, capacity, opening hours, signals and temporary barriers.
- The 3D view uses 17,919 building footprints. Only 339 had a height or floor count. Other heights, materials, vegetation and architectural details are illustrative. Relief is a filtered surface model.
- Only a submitted brief and the six planning settings go to DeepSeek via OrcaRouter. The server validates the proposal. Coordinates, clicked routes, population data, reports and map views stay on the device. Use non-sensitive requests.

The [Linden example](https://www.nabil.se/research/walkspan/linden.html) remains available for the controlled experiment with a fictional city. Old comparison links still work.

## Run locally

Extract the ZIP and use Node.js 24 inside the Walkspan directory. No package installation is needed.

```sh
node --test tests/*.test.mjs
node server.mjs
```

Open [the local app](http://127.0.0.1:4173). The map, calculations and exports work offline. To use the optional planner, set ORCAROUTER_API_KEY in the server environment before starting the process. Never put credentials into browser code or public files. The hosted and local service use the same restricted DeepSeek model and verify its free listing. If the check or request fails, use the settings directly.

## Data and methods

[Build instructions, formats and sources](https://github.com/nabilalharethi/portfolio/tree/main/scripts/vaxjo) are included under scripts/vaxjo in the ZIP.

- Network and buildings © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), 1 January 2027. The derived databases [vaxjo.bin](https://www.nabil.se/research/walkspan/vaxjo.bin) and [buildings.bin](https://www.nabil.se/research/walkspan/buildings.bin) are offered under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Source: [Statistics Sweden](https://www.scb.se/vara-tjanster/oppna-data/oppna-geodata/statistik-pa-rutor/), population grid at 31 December 2025. Public library context from [Växjö kommun](https://vaxjo.se/sidor/se-och-gora/kultur-och-noje/litteratur-och-bibliotek.html).
- Relief data produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. The licensors and bodies responsible for the Copernicus programme have no liability for use of these data.

The research question is whether seeing alternative origin assumptions helps people identify when a recommendation is sensitive to data resolution. No user study has yet been run. Background reading includes [Church and ReVelle on maximal coverage](https://doi.org/10.1111/j.1435-5597.1974.tb00902.x), [Hakimi on graph medians](https://doi.org/10.1287/opre.12.3.450) and [Amershi and colleagues on human–AI interaction](https://www.microsoft.com/en-us/research/project/guidelines-for-human-ai-interaction/).
