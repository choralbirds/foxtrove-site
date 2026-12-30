# Foxtrove website

The public website for the Foxtrove app: a landing page, the privacy policy, the terms of use and the support page.

- `src/` holds each page's content. `build.mjs` wraps it in the shared header and footer.
- `static/` holds the styles, fonts and images, copied across as they are.
- `docs/` is the built site and the folder that gets published. Do not edit it by hand.

After changing anything, rebuild and commit:

```sh
node build.mjs
```

To look at it locally, serve the `docs` folder, for example with `npx http-server docs`.

The privacy policy and terms describe what the app does. When the app starts sending data to a new service, or the prices or limits change, update `src/privacy.html`, `src/terms.html` and `src/index.html` to match.
