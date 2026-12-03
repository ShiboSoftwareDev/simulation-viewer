import { expect, test } from "@playwright/test"
import { biasCircuit, transientCircuit } from "../../demo/fixtures"

test("renders direct SVG charts, toggles traces and inspects actual samples", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  await page.goto("/")
  await expect(
    page.getByRole("img", { name: "Voltage versus Time" }),
  ).toBeVisible()
  await expect(
    page.getByRole("img", { name: "Current versus Time" }),
  ).toBeVisible()
  await expect(page.locator(".simv img")).toHaveCount(0)
  const output = page.getByRole("button", { name: /VOUT/ })
  await output.click()
  await expect(output).toHaveAttribute("aria-pressed", "false")
  await expect(page.locator('path[data-series-id="output"]')).toHaveCount(0)
  await output.click()
  await expect(page.locator('path[data-series-id="output"]')).toHaveCount(1)
  const inspector = page.getByRole("group", {
    name: /^Voltage sample inspector/,
  })
  await inspector.focus()
  await page.keyboard.press("Home")
  await expect(page.locator(".simv-readout")).toContainText("VOUT: 0 V")
  await page.keyboard.press("End")
  await expect(page.locator(".simv-readout")).toContainText("12 ms")
  await page.keyboard.press("Escape")
  await expect(page.locator(".simv-readout")).toHaveCount(0)
  expect(errors).toEqual([])
})

test("wheel and drag leave chart scale and position unchanged", async ({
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
  expect(
    await chart.evaluate((element) => getComputedStyle(element).cursor),
  ).toBe("default")
})

test("switches experiments, AC magnitude/phase and DC operating points", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Simulation", { exact: true }).selectOption("low-pass")
  await expect(
    page.getByRole("img", { name: "Voltage versus Frequency" }),
  ).toBeVisible()
  await page.getByLabel("AC view", { exact: true }).selectOption("phase")
  await expect(
    page.getByRole("img", { name: "Phase versus Frequency" }),
  ).toBeVisible()
  await page.getByLabel("Simulation", { exact: true }).selectOption("bias")
  await expect(
    page.getByRole("table", { name: "DC operating points" }),
  ).toContainText("2.5 nA")
  await expect(page.locator(".simv svg")).toHaveCount(0)
})

test("displays saved receiver eyes without joining separate windows", async ({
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
  await expect(page.getByRole("button", { name: /DQ0/ })).toContainText(
    "2,001 samples · 42 eye windows",
  )
  await page.getByLabel("Result", { exact: true }).selectOption("")
  await expect(
    page.locator('path[data-series-id="receiver-recording"]'),
  ).toHaveCount(1)
})

test("large recordings retain their sample count and finite display geometry", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Example", { exact: true }).selectOption("large")
  await expect(
    page.getByRole("button", { name: /isolated extrema/ }),
  ).toContainText("200,001 samples")
  const d = await page
    .locator('path[data-series-id="large-voltage"]')
    .getAttribute("d")
  expect(d).not.toMatch(/NaN|Infinity/)
  expect(d!.split("L").length).toBeLessThan(4500)
})

for (const width of [320, 390, 768]) {
  test(`fits ${width}px without shrinking text or overflowing the document`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/")
    const chart = page.getByRole("img", { name: "Voltage versus Time" })
    await expect(chart).toBeVisible()
    await expect
      .poll(async () =>
        chart.evaluate((element) =>
          Number(element.getAttribute("viewBox")!.split(" ")[2]),
        ),
      )
      .toBeLessThan(width)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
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

test("resizes plots when the container width changes", async ({ page }) => {
  await page.goto("/")
  const chart = page.getByRole("img", { name: "Voltage versus Time" })
  await expect
    .poll(async () => chart.getAttribute("viewBox"))
    .not.toContain("0 0 800 ")
  const original = await chart.getAttribute("viewBox")
  await page.setViewportSize({ width: 480, height: 900 })
  await expect
    .poll(async () => chart.getAttribute("viewBox"))
    .not.toBe(original)
})

test("reports malformed recordings separately from missing simulations", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Example", { exact: true }).selectOption("error")
  await expect(page.getByRole("alert")).toContainText(
    "Unable to display simulation",
  )
  await expect(page.getByRole("alert")).toContainText("coordinates")
  await page.getByLabel("Example", { exact: true }).selectOption("empty")
  await expect(page.getByRole("status")).toContainText("No simulation found")
})

test("reconciles selection when an uploaded document changes", async ({
  page,
}) => {
  await page.goto("/")
  const upload = page.getByLabel("Open Circuit JSON", { exact: true })
  await upload.setInputFiles({
    name: "startup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(transientCircuit)),
  })
  await expect(
    page.getByRole("img", { name: "Voltage versus Time" }),
  ).toBeVisible()
  await upload.setInputFiles({
    name: "bias.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(biasCircuit)),
  })
  await expect(
    page.getByRole("table", { name: "DC operating points" }),
  ).toBeVisible()
  await expect(page.getByRole("alert")).toHaveCount(0)
})

test("all traces can be hidden and restored by keyboard", async ({ page }) => {
  await page.goto("/")
  const buttons = page.locator(".simv-legend button")
  for (const button of await buttons.all()) await button.click()
  await expect(page.getByRole("status")).toContainText("All traces hidden")
  await buttons.first().focus()
  await page.keyboard.press("Enter")
  await expect(
    page.getByRole("img", { name: "Voltage versus Time" }),
  ).toBeVisible()
})
