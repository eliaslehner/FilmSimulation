# Film Simulation

**filmsim** lets you edit a few photos on your computer without installing a full photo suite or setting up a catalogue. Open a photo in your browser, compare two film looks and download an edited copy. Your photos stay on your device.

## Run it on your computer

You need a browser, [Node.js](https://nodejs.org/en/download) **24.24.0 or a newer 24.x release** and npm. Check your version with `node -v`. You can skip `.env` setup. No account, email address or domain is required.

### First time

1. On GitHub, choose **Code → Download ZIP** and extract it, or clone the repository.
2. Open a terminal in the folder containing `package.json`. On Windows you can use Command Prompt.
3. Install the dependencies and build the editor. The first install needs an internet connection to download the packages.

```sh
npm ci --ignore-scripts
npm run build
```

### Start the editor

Run this command in the project folder each time you want to edit photos.

```sh
npm start -- --hostname 127.0.0.1
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000) in your browser. Keep the terminal open while you edit. Press **Ctrl+C** in the terminal to stop the server. After updating the project, repeat the install and build steps.

## Edit your first photo

1. Drag a JPEG, PNG, WebP or [Fujifilm RAF](#fujifilm-raf-files) onto the editor, or click **Browse Files**.
2. In **Library**, try **Classic Chrome** for muted colours. Choose **Compare** and change **Original** to **Acros** to see a black-and-white version alongside it. The side labelled **Edited** is the one you’ll export.
3. Open **Create** to adjust brightness, contrast, saturation, grain, split toning or the tone curve. Use **Split** to check your changes against the original.
4. Click **Export**, pick JPEG, PNG or WebP, then click **Download**. For example, exporting `sunset.jpg` as JPEG gives you `sunset_filmsim.jpg`. The original stays untouched.

To use the same look on another photo, drop the next file onto the editor. Choose **Reset** in **Create** to start with neutral settings.

## Keep a look for later

A *recipe* is a set of adjustments you can reuse on other photos.

| Action | What you keep |
| --- | --- |
| **Create → Save** | A named recipe in this browser’s Library |
| **Create → Export Recipe** | A JSON file with the active settings, without the photo |
| **Library → Import** | A recipe from a JSON file, ready to use on the open photo |

The browser remembers your recipes, last adjustments, view mode and theme at the address you used. Opening a different browser or port gives you a separate library. Export recipes you want to keep before clearing site data. Reloading the page clears the open photo.

## Fujifilm RAF files

filmsim opens the JPEG preview inside a RAF. The camera has already applied its colour and tone settings to that preview. The editor shows its pixel dimensions and exports at that size, which can be smaller than the full photo.

For full resolution, open a full-size camera JPEG or develop the RAW file in a RAW converter first. The presets approximate film looks. They do not change the camera’s settings or develop raw sensor data.

## Shortcuts

| Key | Action |
| --- | --- |
| `1` / `2` / `3` | Single / Split / Compare |
| `+` / `-` | Zoom in or out |
| `0` | Fit the photo and centre it |
| `←` / `→` | Move the divider when the split handle has focus |

## Development

For live updates while working on the code, use `npm run dev -- --hostname 127.0.0.1` instead of starting the built app. Run `npm test` and `npm run lint` to check changes. The tests use synthetic data. You can open your own photos from anywhere on your computer and leave them outside the repository.

## License

All rights reserved. No license has been granted for this project.
