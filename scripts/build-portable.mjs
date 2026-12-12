import { mkdir, readFile, readdir, writeFile } from "node:fs/promises"
import { build } from "esbuild"
import postcss from "postcss"
import tailwindcss from "@tailwindcss/postcss"

const text = path => readFile(path, "utf8")
const base64 = path => readFile(path, "base64")
const escapeHTML = value => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")

// Include notices only for packages whose code, styles or fonts ship in this file.
async function notices(output) {
  const dirs = new Set(["node_modules/tailwindcss", "node_modules/tw-animate-css", "node_modules/geist"])
  for (const [file, input] of Object.entries(output.inputs)) {
    const dir = file.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//)?.[1]
    if (dir && input.bytesInOutput > 0) dirs.add(dir)
  }

  const groups = new Map()
  for (const dir of [...dirs].sort()) {
    const { name, version } = JSON.parse(await text(dir + "/package.json"))
    const files = (await readdir(dir)).filter(f => /^(license|licence|notice|copying)(\.(md|txt))?$/i.test(f)).sort()
    if (!files.length) throw new Error("Missing license for " + name)
    const notice = (await Promise.all(files.map(f => text(dir + "/" + f)))).join("\n").trim()
    if (!groups.has(notice)) groups.set(notice, [])
    groups.get(notice).push(name + " " + version)
  }
  return [
    await text("LICENSE"),
    await text("THIRD_PARTY_NOTICES.md"),
    ...Array.from(groups, ([notice, names]) => names.join(", ") + "\n\n" + notice),
  ].join("\n\n")
}

const bundle = await build({
  entryPoints: ["portable/main.tsx"],
  tsconfig: "tsconfig.json",
  alias: { "next/link": "./portable/Link.tsx" },
  define: { "process.env.NODE_ENV": '"production"' },
  target: "es2022",
  bundle: true,
  minify: true,
  write: false,
  metafile: true,
  legalComments: "inline",
})
if (bundle.outputFiles.length !== 1) throw new Error("Expected one inline script")
const js = bundle.outputFiles[0].text
const licenses = await notices(Object.values(bundle.metafile.outputs)[0])
const from = "app/globals.css"
const { css } = await postcss([tailwindcss({ optimize: true })]).process(await text(from), { from })
const fonts = "node_modules/geist/dist/fonts/"
const sans = await base64(fonts + "geist-sans/Geist-Variable.woff2")
const mono = await base64(fonts + "geist-mono/GeistMono-Variable.woff2")
const icon = await base64("app/favicon.ico")
if (/<\/script/i.test(js) || /<\/style/i.test(css)) throw new Error("Unexpected inline closing tag")

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; base-uri 'none'; form-action 'none'">
<title>filmsim</title>
<link rel="icon" href="data:image/x-icon;base64,${icon}">
<style>
@font-face{font-family:Geist;src:url(data:font/woff2;base64,${sans});font-weight:100 900}
@font-face{font-family:GeistMono;src:url(data:font/woff2;base64,${mono});font-weight:100 900}
:root{--font-geist-sans:Geist,system-ui,sans-serif;--font-geist-mono:GeistMono,monospace}
${css}
</style>
</head>
<body class="font-sans antialiased">
<noscript>Enable JavaScript to edit photos locally.</noscript>
<div id="editor"></div>
<pre id="licenses" hidden>${escapeHTML(licenses)}</pre>
<script>${js}</script>
</body></html>\n`

await mkdir("out", { recursive: true })
await writeFile("out/FilmSimulation.html", html)
console.log("Built out/FilmSimulation.html (" + Buffer.byteLength(html) + " bytes)")
