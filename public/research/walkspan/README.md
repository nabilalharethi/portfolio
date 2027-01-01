# Walkspan

**Two plans differ by 25 people. Why do 4,797 people change from covered to uncovered or vice versa?**

[Open the lab](https://www.nabil.se/research/walkspan/index.html) · [Project notes](https://www.nabil.se/projects/walkspan) · [Standalone source ZIP](https://www.nabil.se/Walkspan.zip)

Walkspan is Nabil Al-Harethi’s independent experiment in human–AI interaction. You choose where a fictional city should build libraries. DeepSeek translates a brief into editable settings. The map shows who would gain or lose walking access.

## Try it in one minute

1. Choose **Changes**. Green areas gain access and orange areas lose it compared with the reference plan.
2. Select **Ask DeepSeek** with the suggested request about the least served district. Review the goal. Apply it, or use the planning goal menu directly.
3. Choose **View both plans**. Check how South Park and Highwood move in different directions.
4. Reset and close the central bridge. Check whether the best pair stays the same.
5. Open **Export** to copy a comparison link, save an offline HTML report or download all eligible plans as CSV. Shared links restore both plans without the written brief.

## The worked example

The example uses a deterministic simulated population of 23,316 people. The twelve candidate sites and population distribution were designed to illustrate a trade-off. With two libraries, 75 metres per minute, a ten-minute walk and all bridges open, the solver checks all 66 pairs.

| Objective | Sites | People covered | Lowest district share | Mean walk |
| --- | --- | ---: | ---: | ---: |
| Highest total | F + H | 15,680 | 19.2% | 8.71 min |
| Highest minimum district share | E + H | 15,655 | 30.3% | 8.27 min |

Moving from F + H to E + H brings 2,386 residents inside the limit and puts 2,411 outside it. The net change is −25. This is a calculation on a fictional network. No municipal or participant records were used.

## Run the standalone ZIP

Extract the ZIP, open a terminal in the Walkspan directory and use Node.js 24. No package installation is needed.

```sh
node server.mjs
```

Open [the local lab](http://127.0.0.1:4173). The map, solver, settings and exports work offline. To enable the optional interpreter, configure ORCAROUTER_API_KEY in the server environment before starting the process. Keep credentials outside the public directory and Git. The hosted and local service use the same free DeepSeek model and check the provider catalog. If the check or request fails, use the manual controls. Provider limits and availability can change.

Run the included tests with `node --test tests/*.test.mjs`. For a checkout of the full portfolio, follow the repository README. The study lives in public/research/walkspan, the shared server is in src/lib/research-ai.server.ts and the tests are in tests.

## How to inspect the result

- city.mjs generates 330 population origins, local streets and three bridges. Edge lengths are in rounded metres. A closed crossing is removed from the routing graph.
- Dijkstra’s algorithm computes site distances. The solver enumerates each feasible set of one to three sites and assigns each origin to the closest library. A walking time exactly on the threshold counts as covered.
- Maximum reach counts people. The district objective maximizes the smallest district coverage fraction. Mean walking time is weighted by population, including uncovered residents. Ties use reach, minimum share, mean distance and then site code.
- cartography.mjs draws the blocks around those origins. The buildings are illustrative. Selecting a street traces the walk from the nearest intersection.
- The plot highlights plans that cannot improve either coverage measure without reducing the other. The table includes overlapping points and every tied plan.
- Only a submitted brief and the six settings are sent for interpretation through OrcaRouter. No conversation history, saved comparison or local report is included. Interpretations can be wrong. Check the proposal before applying it.

## Research question

Does a map of who gains and loses access help people recognize the impact of a decision when the overall score barely moves?

A future study could randomly assign users to a totals-only display or the same totals with a change map. Ask which district loses the most residents and how many people change access status. Compare accuracy, time and confidence, counterbalancing the direction of the switch. No human study has been run. The city omits capacity, terrain, construction costs and differences in walking pace within a scenario.

## Reading

- Church and ReVelle (1974), [The maximal covering location problem](https://doi.org/10.1111/j.1435-5597.1974.tb00902.x).
- Hakimi (1964), [Optimum locations of switching centers and the absolute centers and medians of a graph](https://doi.org/10.1287/opre.12.3.450).
- Amershi and colleagues (2019), [Guidelines for human–AI interaction](https://www.microsoft.com/en-us/research/project/guidelines-for-human-ai-interaction/).
