import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import { biasCircuit, transientCircuit } from "../../demo/fixtures"

test("native plots share a recorded-sample cursor and support keyboard inspection", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/")
  await expect(
    page.getByRole("img", { name: "Voltage versus Time" }),
  ).toBeVisible()
  await expect(
    page.getByRole("img", { name: "Current versus Time" }),
  ).toBeVisible()
  await expect(page.locator(".simv img")).toHaveCount(0)
  const inspector = page.getByRole("group", {
    name: /^Voltage sample inspector/,
  })
  await inspector.focus()
  await page.keyboard.press("Home")
  await expect(page.locator(".simv-measurements")).toContainText("0 V")
  await expect(page.locator('.simv-plot [data-cursor="A"]')).toHaveCount(2)
  await page.keyboard.press("End")
  await expect(page.locator(".simv-measurements")).toContainText("12 ms")
  await page.keyboard.press("ArrowLeft")
  await expect(page.locator(".simv-measurements")).toContainText("11.99 ms")
  await page.keyboard.press("Escape")
  await expect(page.locator('.simv-plot [data-cursor="A"]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test("visibility, filtering, selection and isolation stay separate and scales stay stable", async ({
  page,
}) => {
  await page.goto("/")
  const path = page.locator('path[data-series-id="output"]')
  const original = await path.getAttribute("d")
  const reference = page.getByRole("button", {
    name: "Show Reference · 3.3 V",
    exact: true,
  })
  await reference.click()
  await expect(reference).toHaveAttribute("aria-pressed", "false")
  await expect(path).toHaveAttribute("d", original!)
  await page.getByLabel("Filter signals").fill("load")
  await expect(
    page.getByRole("button", { name: "Inspect VOUT", exact: true }),
  ).toHaveCount(0)
  await page
    .getByRole("button", { name: "Inspect Load current", exact: true })
    .click()
  await expect(page.locator(".simv-signal-details")).toContainText(
    "Load current",
  )
  await page.getByRole("button", { name: "Isolate", exact: true }).click()
  await expect(path).toHaveCount(0)
  await expect(page.locator('path[data-series-id="load"]')).toHaveCount(1)
  await page.getByLabel("Filter signals").fill("")
  await page.getByRole("button", { name: "Show all", exact: true }).click()
  await expect(path).toHaveAttribute("d", original!)
})

test("two held cursors compare exact endpoint samples and can be cleared", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Compare", exact: true }).click()
  const inspector = page.getByRole("group", {
    name: /^Voltage sample inspector/,
  })
  await inspector.focus()
  await page.keyboard.press("Home")
  await page
    .getByRole("button", { name: "Place cursor B", exact: true })
    .click()
  await inspector.focus()
  await page.keyboard.press("End")
  await expect(page.locator(".simv-measurements")).toContainText(
    "Δ time · B − A12 ms",
  )
  await expect(page.locator(".simv-measurements")).toContainText(
    "Δ VOUT3.2967 V",
  )
  const a = await page
    .locator('.simv-plot [data-cursor="A"] > line')
    .evaluateAll((lines) => lines.map((line) => line.getAttribute("x1")))
  expect(a[0]).toBe(a[1])
  await page.getByRole("button", { name: "Clear cursors", exact: true }).click()
  await expect(page.locator(".simv-inspect-hint")).toBeVisible()
})

test("pointer inspection snaps to samples and a clicked sample remains held", async ({
  page,
}) => {
  await page.goto("/")
  const chart = page.getByRole("img", { name: "Voltage versus Time" })
  const bounds = (await chart.boundingBox())!
  await chart.click({ position: { x: bounds.width * 0.51, y: 80 } })
  const value = await page.locator(".simv-measurements").textContent()
  await page.mouse.move(5, 5)
  await expect(page.locator(".simv-measurements")).toHaveText(value!)
  await expect(page.locator(".simv-measurements")).toContainText("Held")
})

test("wheel and drag leave the plot domain and geometry unchanged", async ({
  page,
}) => {
  await page.goto("/")
  const chart = page.getByRole("img", { name: "Voltage versus Time" })
  const original = await chart.getAttribute("viewBox")
  const path = await page
    .locator('path[data-series-id="output"]')
    .getAttribute("d")
  const bounds = (await chart.boundingBox())!
  await page.mouse.move(bounds.x + 120, bounds.y + 90)
  await page.mouse.wheel(0, -300)
  await page.mouse.down()
  await page.mouse.move(bounds.x + 220, bounds.y + 130)
  await page.mouse.up()
  await expect(chart).toHaveAttribute("viewBox", original!)
  await expect(page.locator('path[data-series-id="output"]')).toHaveAttribute(
    "d",
    path!,
  )
  expect(
    await chart.evaluate((element) => getComputedStyle(element).transform),
  ).toBe("none")
})

test("AC starts with linked magnitude/phase and can show either independently", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Simulation", { exact: true }).selectOption("low-pass")
  await expect(
    page.getByRole("img", { name: "Voltage versus Frequency" }),
  ).toBeVisible()
  await expect(
    page.getByRole("img", { name: "Phase versus Frequency" }),
  ).toBeVisible()
  await page.getByRole("group", { name: /^Voltage sample inspector/ }).focus()
  await page.keyboard.press("End")
  await expect(page.locator('.simv-plot [data-cursor="A"]')).toHaveCount(2)
  await page.getByLabel("AC view", { exact: true }).selectOption("phase")
  await expect(
    page.getByRole("img", { name: "Voltage versus Frequency" }),
  ).toHaveCount(0)
  await expect(page.locator(".simv-measurements")).toContainText("1 MHz")
  await expect(
    page.getByRole("img", { name: "Phase versus Frequency" }),
  ).toBeVisible()
})

test("operating points are a measurement table with a working CSV export", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Simulation", { exact: true }).selectOption("bias")
  await expect(
    page.getByRole("table", { name: "DC operating points" }),
  ).toContainText("2.5 nA")
  await expect(page.locator(".simv-plot")).toHaveCount(0)
  const downloading = page.waitForEvent("download")
  await page
    .getByRole("button", { name: "Export raw samples as CSV", exact: true })
    .click()
  const download = await downloading
  const csv = await readFile((await download.path())!, "utf8")
  expect(csv).toContain("signal,value,unit\r\n")
  expect(csv).toContain(",3.3,V\r\n")
})

test("scope inspector shows physical values and scale metadata", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Example", { exact: true }).selectOption("scope")
  await expect(
    page.getByRole("img", { name: "Oscilloscope versus Time" }),
  ).toBeVisible()
  await expect(page.locator(".simv-signal-details")).toContainText("500 mV/div")
  await page
    .getByRole("group", { name: /^Oscilloscope sample inspector/ })
    .focus()
  await page.keyboard.press("Home")
  await expect(page.locator(".simv-measurements")).toContainText("0 V")
})

test("receiver eyes keep separate windows and have explicit raw-recording metadata", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Example", { exact: true }).selectOption("eye")
  await page.getByLabel("Result", { exact: true }).selectOption("receiver-eye")
  await expect(
    page.getByRole("img", { name: /Voltage versus Time within/ }),
  ).toBeVisible()
  await expect(
    page.locator('path[data-series-id="receiver-recording"]'),
  ).toHaveCount(42)
  await expect(page.locator(".simv-signal-details")).toContainText(
    "Eye windows42",
  )
  await expect(page.locator(".simv-signal-details")).toContainText(
    "Samples2,001",
  )
  await expect(
    page.getByRole("button", { name: "Compare", exact: true }),
  ).toHaveCount(0)
})

test("large recordings retain extrema, finite geometry and all samples in the CSV", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Example", { exact: true }).selectOption("large")
  await expect(page.locator(".simv-signal-details")).toContainText("200,001")
  const d = await page
    .locator('path[data-series-id="large-voltage"]')
    .getAttribute("d")
  expect(d).not.toMatch(/NaN|Infinity/)
  expect(d!.split("L").length).toBeLessThan(4500)
  const downloading = page.waitForEvent("download")
  await page
    .getByRole("button", { name: "Export raw samples as CSV", exact: true })
    .click()
  const download = await downloading
  const csv = await readFile((await download.path())!, "utf8")
  expect(csv.trimEnd().split("\r\n")).toHaveLength(200002)
})

for (const width of [320, 390, 768]) {
  test(`fits ${width}px with readable ticks and reachable controls`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/")
    const chart = page.getByRole("img", { name: "Voltage versus Time" })
    await expect(chart).toBeVisible()
    await expect
      .poll(() =>
        chart.evaluate((element) =>
          Number(element.getAttribute("viewBox")!.split(" ")[2]),
        ),
      )
      .toBeLessThan(width)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
    const exportButton = await page
      .getByRole("button", { name: "Export raw samples as CSV", exact: true })
      .boundingBox()
    expect(exportButton!.x + exportButton!.width).toBeLessThanOrEqual(width)
    expect(
      await chart
        .locator("text")
        .first()
        .evaluate((element) => parseFloat(getComputedStyle(element).fontSize)),
    ).toBeGreaterThanOrEqual(11)
    await page
      .getByLabel("Simulation", { exact: true })
      .selectOption("low-pass")
    await page.getByLabel("AC view", { exact: true }).selectOption("phase")
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
    const ticks = await page
      .locator('.simv text[data-axis="x"]')
      .evaluateAll((elements) =>
        elements.map((element) => {
          const box = element.getBoundingClientRect()
          return { left: box.left, right: box.right }
        }),
      )
    for (let index = 1; index < ticks.length; index++)
      expect(ticks[index]!.left).toBeGreaterThan(ticks[index - 1]!.right)
  })
}

test("mobile signals trap focus, close on Escape and restore focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await page.getByRole("button", { name: "Signals", exact: true }).click()
  const dialog = page.getByRole("dialog", { name: "Signals", exact: true })
  await expect(dialog).toBeVisible()
  await expect(page.getByLabel("Filter signals")).toBeFocused()
  const focusable = dialog.locator("button:not([disabled]),input")
  await focusable.last().focus()
  await page.keyboard.press("Tab")
  await expect(focusable.first()).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(
    page.getByRole("button", { name: "Signals", exact: true }),
  ).toBeFocused()
})

test("resizes within an embedded container and lets the signal panel be collapsed", async ({
  page,
}) => {
  await page.goto("/")
  const chart = page.getByRole("img", { name: "Voltage versus Time" })
  const original = await chart.getAttribute("viewBox")
  await page.getByRole("button", { name: "Signals", exact: true }).click()
  await expect.poll(() => chart.getAttribute("viewBox")).not.toBe(original)
  await page.locator(".simv").evaluate((element) => {
    ;(element as HTMLElement).style.width = "480px"
  })
  await expect(page.locator(".simv-workspace")).toHaveAttribute(
    "data-narrow",
    "true",
  )
  await expect
    .poll(() =>
      chart.evaluate((element) =>
        Number(element.getAttribute("viewBox")!.split(" ")[2]),
      ),
    )
    .toBeLessThan(480)
})

test("all signals can be hidden and restored without a dead end", async ({
  page,
}) => {
  await page.goto("/")
  for (const button of await page.locator(".simv-visibility").all())
    await button.click()
  await expect(page.getByRole("status")).toContainText("All traces hidden")
  await page
    .getByRole("button", { name: "Show all signals", exact: true })
    .click()
  await expect(page.locator('path[data-series-id="output"]')).toHaveCount(1)
})

test("malformed, empty and replacement documents reconcile cleanly", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Example", { exact: true }).selectOption("error")
  await expect(page.getByRole("alert")).toContainText("coordinates")
  await page.getByLabel("Example", { exact: true }).selectOption("empty")
  await expect(page.getByRole("status")).toContainText("No simulation found")
  const upload = page.getByLabel("Open Circuit JSON", { exact: true })
  for (const [name, circuit] of [
    ["startup", transientCircuit],
    ["bias", biasCircuit],
  ] as const) {
    await upload.setInputFiles({
      name: `${name}.json`,
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(circuit)),
    })
  }
  await expect(
    page.getByRole("table", { name: "DC operating points" }),
  ).toBeVisible()
  await expect(page.getByRole("alert")).toHaveCount(0)
})

test("display settings change theme and grid without altering samples", async ({
  page,
}) => {
  await page.goto("/")
  const path = page.locator('path[data-series-id="output"]')
  const original = await path.getAttribute("d")
  await page.getByLabel("Display settings", { exact: true }).click()
  await page.getByRole("button", { name: "Dark", exact: true }).click()
  await expect(page.locator(".simv")).toHaveAttribute("data-theme", "dark")
  await page.getByLabel("Show grid", { exact: true }).uncheck()
  await expect(path).toHaveAttribute("d", original!)
  await page.keyboard.press("Escape")
  await expect(page.locator(".simv-display")).not.toHaveAttribute("open", "")
})

for (const theme of ["light", "dark"] as const) {
  test(`${theme} workspace meets automated WCAG AA checks`, async ({
    page,
  }) => {
    await page.goto("/")
    if (theme === "dark") {
      await page.getByLabel("Display settings", { exact: true }).click()
      await page.getByRole("button", { name: "Dark", exact: true }).click()
      await page.keyboard.press("Escape")
    }
    await page.getByRole("button", { name: "Compare", exact: true }).click()
    await page.waitForTimeout(200)
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze()
    expect(results.violations).toEqual([])
  })
}
