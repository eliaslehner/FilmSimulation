# Contributing to Film Simulation

The editor works on one photo at a time. Keep edits in the browser and preserve the original file. Changes should work offline without accounts or external services.

## Set up the project

Use the Node.js version in [`.nvmrc`](./.nvmrc) and run these commands from the repository root.

```sh
npm ci --ignore-scripts
npm run dev -- --hostname 127.0.0.1
```

Open [the local editor](http://127.0.0.1:3000). Stop it with **Ctrl+C** before running the production build.

## Check a change

```sh
npm test
npm run lint
npm run typecheck
npm run build
npm run build:portable
npx playwright install --only-shell chromium
npm run test:e2e
npm run test:portable
```

The first browser suite starts and stops the built app on port 3187. The second suite opens `out/FilmSimulation.html` directly with the network disabled. To use an installed Chrome instead of downloading Chromium, set `PLAYWRIGHT_CHANNEL=chrome` in your environment.

- The unit tests cover recipe validation, image decoding and pixel adjustments.
- For UI changes, check the desktop and narrow layouts, including keyboard navigation.
- Use synthetic fixtures in tests. Keep personal photos outside the repository or in the ignored `private-photos/` directory.
- Generated builds, browser traces and screenshots from local tests stay out of Git.

## Submit a change

Keep pull requests focused and use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/). Describe the user-visible change and how you tested it. If you include a screenshot, use a photo you can share and check it for personal information.

Use the issue forms for bugs and feature requests. Follow [SECURITY.md](./SECURITY.md) for private reports.
