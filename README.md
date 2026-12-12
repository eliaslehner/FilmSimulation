<h1 align="center">Film Simulation</h1>

<p align="center">
  <strong>filmsim</strong> lets you compare film looks, fine-tune colours and export a copy in your browser.<br>
  Your photos stay on your computer. No account or subscription required.
</p>

<p align="center">
  <a href="#run-locally">Run locally</a> ·
  <a href="#compare-film-looks">Presets</a> ·
  <a href="#fujifilm-raf-files">Fujifilm RAF</a>
</p>

<picture>
  <source media="(max-width: 640px)" srcset="./assets/readme/split-small.png">
  <img src="./assets/readme/split-dark.png" width="100%" alt="The filmsim editor in Split view. A divider separates the original colour photograph of Mount Fuji and Chūreitō Pagoda from the black-and-white Acros edit.">
</picture>

<p align="center">
  <em>Split view · Original on the left, Acros on the right</em>
</p>

## Run locally

Use [Node.js](https://nodejs.org/en/download) **24.24.0 or a newer 24.x release** and npm. Check with `node -v`. You can skip `.env` setup. No domain or email address is required.

**First time** · Clone the repository or choose **Code → Download ZIP** and extract it. Open a terminal (Command Prompt on Windows) in the folder containing `package.json`. Run these commands to download the dependencies and build the editor.

```sh
npm ci --ignore-scripts
npm run build
```

**Each session** · Start the editor from that same folder.

```sh
npm start -- --hostname 127.0.0.1
```

Open [127.0.0.1:3000](http://127.0.0.1:3000) and leave the terminal open while you edit. Press **Ctrl+C** in the terminal to stop. Repeat the install and build steps after updating the project.

## Compare film looks

Start with one of eight presets. Compare the red woodwork and the shadows in the trees across these three examples.

<p align="center">
  <img src="./assets/readme/classic-chrome.png" width="32%" alt="Classic Chrome with a muted blue sky and deep green shadows">
  <img src="./assets/readme/kodak-gold.png" width="32%" alt="Kodak Gold 200 with a brighter sky and saturated red woodwork">
  <img src="./assets/readme/faded-film.png" width="32%" alt="Faded Film with soft contrast and lighter shadows in the trees">
  <br>
  <em>Classic Chrome · Kodak Gold 200 · Faded Film</em>
</p>

1. Drop a JPEG, PNG, WebP or [Fujifilm RAF](#fujifilm-raf-files) onto the editor, or choose **Browse Files**.
2. Select **Classic Chrome** in **Library**. Switch to **Compare** and change **Original** to **Kodak Gold 200**. The side labelled **Edited** is the one you’ll export.
3. Adjust brightness, contrast, saturation, grain, split toning and the tone curve in **Create**. In **Split**, drag the divider to check the original. **Reset** returns to the neutral recipe.
4. Choose **Export**, pick JPEG, PNG or WebP, then click **Download**. The new file gets a `_filmsim` suffix. The original stays untouched.

## Reuse a recipe

A recipe is a set of adjustments. Drop another photo onto the editor to apply the same settings. To keep them for later, enter a name in **Create** and click **Save**. Your recipe will appear in **Library**.

**Export Recipe** downloads the settings as JSON without the photo. Use **Library → Import** to bring them into another browser.

Use the same browser profile and local address to find your library again. Reloading clears the open photo but keeps your recipes and adjustments. Back up recipes before clearing site data.

## Fujifilm RAF files

filmsim edits the JPEG preview embedded in a RAF file. That preview already includes the camera’s colour and tone settings. The dimensions above the photo show the export size, which can be smaller than the full image.

For full resolution, open a full-size camera JPEG or develop the RAW file in a RAW converter first. The presets approximate film looks. The editor does not develop raw sensor data.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `1` / `2` / `3` | Single / Split / Compare |
| `+` / `-` | Zoom in or out |
| `0` | Fit and centre the photo |
| `←` / `→` | Move the divider when the split handle has focus |

## Development

Use `npm run dev -- --hostname 127.0.0.1` for live updates while editing the code. Run `npm test` and `npm run lint` to check your changes. The tests use synthetic data.

## Photo credit and license

The screenshots show [Mount Fuji and Chūreitō Pagoda](https://commons.wikimedia.org/wiki/File:Mt_Fuji_and_Tyureito_pagoda_2.jpg) by Hrykt, available under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

The project code is available under the [MIT License](./LICENSE). See [third-party notices](./THIRD_PARTY_NOTICES.md) for the UI components.
