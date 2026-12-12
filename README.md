# filmsim

Compare two film looks on your own photo, adjust the one you like and save it as a reusable recipe. The editor runs in your browser without an account or photo uploads.

## Try it

1. Open a JPEG, PNG, WebP or Fujifilm RAF.
2. Choose a starting point in **Library**. Try Classic Chrome for muted colour or Acros for black and white.
3. Switch to **Compare** and use the **Original** dropdown to put another recipe next to the active one. **Split** gives you a draggable before/after view.
4. In **Create**, adjust contrast, saturation, brightness, grain, split toning and the tone curve. Give the recipe a name and click **Save**.
5. **Export** downloads the active edit as JPEG, PNG or WebP. **Export Recipe** saves the settings as JSON so you can share or import them on another device.

Press `1`, `2` or `3` for Single, Split or Compare. Use `+` and `-` to zoom, drag to pan and press `0` to fit the image. With the split handle focused, use the left and right arrow keys to fine-tune its position.

## What happens to a RAF?

filmsim reads the [embedded JPEG](https://libopenraw.pages.freedesktop.org/formats/raf/) from the camera file. Your camera's colour and tone settings are already part of that image. The editor displays the available resolution and exports at that size. For example, a Fujifilm X100VI file can contain a 4416 × 2944 preview. For higher resolution, open a full-size JPEG from the camera or your preferred RAW converter.

The presets are independent interpretations. They do not replace the camera's film simulation, develop sensor data or transfer settings to a camera. SVG filters provide the live preview. Canvas renders the export in strips to limit temporary memory use. Grain and fine colour differences can vary between preview and export.

## Run locally

Use Node.js **24.24.0 or a newer 24.x patch or minor release** and npm. The version files select [24.24.0 LTS](https://nodejs.org/en/blog/release/v24.24.0). The engine check rejects older installations.

```sh
npm ci --ignore-scripts
npm run dev
```

Open [localhost:3000](http://localhost:3000). To check a production build, run the following from the project directory.

```sh
npm test
npm run lint
npm run build
npm start
```

The tests use synthetic fixtures. You can keep local images under `private-photos/` or select files directly from outside the repository. Never put private files under `public/`.

## Storage and hosting

- Photos are opened with temporary object URLs. Closing or refreshing the page clears the open photo. The app stores recipes, active adjustments, view mode and theme in browser local storage.
- Imported recipes are limited to 64 KiB. Names may contain up to 50 characters. Numeric adjustments are checked against the editor ranges. Unknown fields are ignored.
- Fonts are bundled locally. The app includes no analytics scripts. A host may still log requests for pages and assets.
- No environment variables are needed locally. For a hosted instance, use [`.env.example`](.env.example) as a template for an ignored `.env.local` file or set the values in your host's build environment.
- Set `NEXT_PUBLIC_SITE_URL` to your public origin to enable indexing and sitemap links. Set `SITE_OPERATOR`, `SITE_ADDRESS` and `SITE_EMAIL` for the imprint. **These values will be public on the built site.** Review the imprint and privacy page against your actual hosting setup before deploying.

## License

No license has been granted for this project. All rights reserved.
