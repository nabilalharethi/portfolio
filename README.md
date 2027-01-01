# Nabil Al-Harethi · Portfolio

[Portfolio](https://www.nabil.se/portfolio) · [Investigate a result in PlotWitness](https://www.nabil.se/research/plotwitness/studio.html#research) · [Describe a form in Clayform](https://www.nabil.se/research/clayform/index.html#design)

## Run and test

Use Node.js 24 and npm. Run `npm ci` followed by `npm run dev`. Run `npm run build` to generate the production site. The service tests use simulated responses and need no key.

```sh
node --test tests/research-ai.test.mjs
npx tsc --noEmit
```

## Hosted research tools

The four projects use `/api/research/ai` on this site. Set `ORCAROUTER_API_KEY` as a server environment secret for the target deployment. Keep it out of the public directory, source, front-end variables and build artifacts. Restrict its use in OrcaRouter to `deepseek/deepseek-v4.1-flash-1214-free` and set provider limits. Redeploy after changing the secret. A GET request to the endpoint reports whether a variable is present. It does not authenticate with the provider.

On a confirmed request the service checks the price listed in the [OrcaRouter catalog](https://api.orcarouter.ai/v1/models). It caches a successful check for one minute and declines requests if it cannot verify zero request pricing. No other model is selected. Provider availability and quotas can change. In-memory request limits are per running instance. They do not enforce an account-wide cap.

- [AfterClass](https://github.com/nabilalharethi/afterclass) compares three study-space recommendations on the Växjö campus. The standalone repository owns the simulator, local server, data preparation and tests. Only the compiled demo, preview and support for the six-setting request are hosted here. To refresh, run `node scripts/bundle.mjs ../portfolio/node_modules/.bin/rolldown` in a sibling AfterClass checkout and copy the four files in its `dist` folder into `public/research/afterclass`. Copy its `preview.webp` to `public/work/AfterClass.webp`. Test the updated demo against the host API.
- [Walkspan](https://www.nabil.se/research/walkspan/index.html) turns a planning brief into six editable settings. It evaluates every eligible library plan on a Växjö walking network or a fictional test city. [Read the worked example](public/research/walkspan/README.md) or [download the standalone source](https://www.nabil.se/Walkspan.zip). Run `node --test tests/*.test.mjs` to test the solver and AI service. Rebuild the standalone ZIP with `python3 scripts/build-walkspan.py`.
- [PlotWitness](https://github.com/nabilalharethi/plotwitness) sends a question, row and measure names and the last operation or selected baseline after review. The analyst validates up to three distinct calculations. The browser produces charts and a downloadable research note from the plotted data. The hosted Studio is generated separately from the offline build using `scripts/online-studio.js`.
- [Clayform](https://github.com/nabilalharethi/Clayform) sends only the current design description. It computes relative edits from the selected version and its parent. The preview, explanations, version history and mesh generation run in the browser. The hosted copy of `dist/index.html` opts in with `data-planner="deepseek"`. Its separate preference study never invokes the service.

The server accepts single calculations, investigations, first designs, revision requests, campus simulations and library planning scenarios. It sends no API credentials to the browser. None of these projects send files or study sessions. Questions and labels can still disclose private information. Use public examples for testing.
