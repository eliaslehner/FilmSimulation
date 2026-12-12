import { expect, test, type Page } from "@playwright/test"
import { readFile } from "node:fs/promises"

// Create a tiny camera preview in the browser so fixtures never contain personal photos.
async function openPhoto(page: Page) {
  const jpeg = await page.evaluate(() => {
    const canvas = document.createElement("canvas")
    canvas.width = 48
    canvas.height = 32
    const ctx = canvas.getContext("2d")!
    ctx.fillStyle = "#db3622"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    return canvas.toDataURL("image/jpeg").split(",")[1]
  })
  const preview = Buffer.from(jpeg, "base64")
  const header = Buffer.alloc(148)
  header.write("FUJIFILMCCD-RAW ")
  header.writeUInt32BE(header.length, 84)
  header.writeUInt32BE(preview.length, 88)
  await page.locator('input[accept*=".raf"]').setInputFiles({
    name: "sample.raf",
    mimeType: "application/octet-stream",
    buffer: Buffer.concat([header, preview]),
  })
  await expect(page.getByText("RAF · Embedded JPEG · 48 × 32")).toBeVisible()
}

const problems = new WeakMap<Page, string[]>()

test.beforeEach(async ({ page }) => {
  const errors: string[] = []
  problems.set(page, errors)
  page.on("pageerror", error => errors.push(error.message))
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("request", request => {
    const url = new URL(request.url())
    if (url.protocol.startsWith("http") && (url.hostname !== "127.0.0.1" || request.method() !== "GET")) {
      errors.push(request.method() + " " + url.origin)
    }
  })
  await page.goto("")
  await expect(page.getByRole("button", { name: /Import Image/ })).toBeVisible()
})

test.afterEach(async ({ page }) => {
  expect(problems.get(page)).toEqual([])
})

test("compare a synthetic RAF and download the edited pixels", async ({ page }) => {
  await openPhoto(page)
  await page.getByRole("tab", { name: "Library" }).click()
  await page.getByRole("button", { name: /^Acros/ }).click()
  await page.keyboard.press("2")
  const split = page.getByRole("slider", { name: "Before/after split position" })
  await split.press("ArrowRight")
  await expect(split).toHaveAttribute("aria-valuenow", "52")
  await page.keyboard.press("3")
  await page.getByLabel("Compare against").selectOption({ label: "Kodak Gold 200" })
  await expect(page.getByText("Edited · Acros")).toBeVisible()
  await page.getByRole("button", { name: "Export", exact: true }).click()
  await page.getByRole("combobox", { name: "Format" }).click()
  await page.getByRole("option", { name: "PNG" }).click()
  const download = page.waitForEvent("download")
  await page.getByRole("button", { name: "Download" }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe("sample_filmsim.png")
  const png = await readFile(await file.path())
  const sample = await page.evaluate(async data => {
    const image = new Image()
    image.src = "data:image/png;base64," + data
    await image.decode()
    const ctx = document.createElement("canvas").getContext("2d")!
    ctx.drawImage(image, 0, 0)
    return [image.width, image.height, ...ctx.getImageData(10, 10, 1, 1).data]
  }, png.toString("base64"))
  const [width, height, r, g, b, alpha] = sample
  expect([width, height, alpha]).toEqual([48, 32, 255])
  expect(r).toBeGreaterThan(0)
  expect(r).toEqual(g)
  expect(g).toEqual(b)
})

test("browser zoom shortcuts leave edits intact and a saved recipe survives reload", async ({ page }) => {
  await openPhoto(page)
  const contrast = page.getByRole("slider", { name: "Contrast" })
  await contrast.press("ArrowRight")
  await expect(contrast).toHaveAttribute("aria-valuenow", "1")
  await page.keyboard.press("Control+0")
  await page.keyboard.press("Meta+0")
  await expect(contrast).toHaveAttribute("aria-valuenow", "1")
  await page.keyboard.press("Control+=")
  await expect(page.getByText("100%", { exact: true })).toBeVisible()
  await page.getByRole("textbox", { name: "Recipe Name" }).fill("Warm afternoon")
  await page.getByRole("button", { name: "Save", exact: true }).click()
  await page.reload()
  await expect(page.getByRole("button", { name: /Import Image/ })).toBeVisible()
  await page.getByRole("tab", { name: "Library" }).click()
  await expect(page.getByRole("button", { name: /^Warm afternoon/ })).toBeVisible()
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain("sample.raf")
})

test("mobile controls contain keyboard focus and restore it on close", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const trigger = page.getByRole("button", { name: "Open controls" })
  await trigger.click()
  const panel = page.getByRole("dialog", { name: "Controls" })
  const close = panel.getByRole("button", { name: "Close" })
  await expect(close).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await expect(panel.getByRole("button", { name: "Reset" })).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(close).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
  await trigger.click()
  await expect(panel).toBeVisible()
  await page.setViewportSize({ width: 1100, height: 780 })
  await expect(panel).toHaveCount(0)
  await expect(page.getByRole("tab", { name: "Library" })).toBeVisible()
})

test("help and privacy pages link back to the editor", async ({ page }) => {
  for (const label of ["About", "Privacy"]) {
    await page.getByRole("link", { name: label }).click()
    await expect(page.getByRole("heading", { name: new RegExp("^" + label), level: 1 })).toBeVisible()
    await page.getByRole("link", { name: "filmsim" }).click()
    await expect(page.getByRole("button", { name: /Import Image/ })).toBeVisible()
  }
})
