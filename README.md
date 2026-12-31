# Nabil Al-Harethi · Portfolio

[Portfolio](https://www.nabil.se/portfolio) · [Ask a question in PlotWitness](https://www.nabil.se/research/plotwitness/studio.html#ask) · [Describe a form in Clayform](https://www.nabil.se/research/clayform/index.html#design)

## Run and test

Use Node.js 24 and npm. Run `npm ci` followed by `npm run dev`. Run `npm run build` to generate the production site. The service tests use simulated responses and need no key.

```sh
node --test tests/research-ai.test.mjs
npx tsc --noEmit
```

## Hosted research tools

Both projects use `/api/research/ai` on this site. Set `ORCAROUTER_API_KEY` as a server environment secret for the target deployment. Keep it out of the public directory, source, front-end variables and build artifacts. Restrict its use in OrcaRouter to `deepseek/deepseek-v4.1-flash-1214-free` and set provider limits. Redeploy after changing the secret. A GET request to the endpoint reports whether a variable is present. It does not authenticate with the provider.

On a confirmed request the service checks the price listed in the [OrcaRouter catalog](https://api.orcarouter.ai/v1/models). It caches a successful check for one minute and declines requests if it cannot verify zero request pricing. No other model is selected. Provider availability and quotas can change. In-memory request limits are per running instance. They do not enforce an account-wide cap.

- [PlotWitness](https://github.com/nabilalharethi/plotwitness) sends a question, row and measure names and the last operation after a review step. It checks a proposed calculation against the current table and computes the result in the browser. The hosted Studio is generated separately from the offline build using `scripts/online-studio.js`.
- [Clayform](https://github.com/nabilalharethi/Clayform) sends only the design description. It checks bounded changes before previewing them, preserves manual choices and generates meshes in the browser. The hosted copy of `dist/index.html` opts in with `data-planner="deepseek"`. Its separate preference study never invokes the service.

The server accepts these two specific request shapes. It sends no API credentials to the browser. Neither project sends files or study sessions. Questions and labels can still disclose private information. Use public examples for testing.
