import { readFile } from "node:fs/promises"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import {
  biasCircuit,
  transientCircuit,
  upstreamFixtures,
} from "../../fixtures/circuit-to-svg"
import { channelCircuit } from "../fixtures/channel-eye"

test("all upstream examples can be selected in the demo", async ({ page }) => {
  await page.goto("/")
  for (const fixture of upstreamFixtures) {
    await page.getByLabel("Example", { exact: true }).selectOption(fixture.id)
    await expect(page.locator(".simv [role=alert]")).toHaveCount(0)
    if (["bias", "parameter-bias"].includes(fixture.id))
      await expect(
        page.getByRole("table", { name: "DC operating points" }),
      ).toBeVisible()
    else await expect(page.locator(".simv-plot").first()).toBeVisible()
    await expect(
      page.getByRole("link", { name: "Source: circuit-to-svg", exact: true }),
    ).toHaveAttribute(
      "href",
      new RegExp(fixture.source.replaceAll(".", "\\.") + "$"),
    )
  }
})

test("the default component is only charts and trace labels", async ({
  page,
}) => {
  await page.goto("/")
  const viewer = page.locator(".simv")
  await expect(viewer.getByRole("img")).toHaveCount(2)
  await expect(viewer.locator("svg")).toHaveCount(2)
  await expect(
    viewer.locator("header, footer, aside, nav, img, select"),
  ).toHaveCount(0)
  await expect(viewer.getByRole("button")).toHaveCount(2)
  const appearance = await viewer.evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      border: style.borderWidth,
      radius: style.borderRadius,
      background: style.backgroundColor,
    }
  })
  expect(appearance).toEqual({
    border: "0px",
    radius: "0px",
    background: "rgb(255, 255, 255)",
  })
  expect(
    await viewer
      .locator(".simv-plot svg > rect")
      .first()
      .evaluate((element) => getComputedStyle(element).fill),
  ).toBe("rgb(255, 255, 255)")
})

test("sample inspection is linked, exact, keyboard accessible and clearable", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("/")
  const inspector = page.getByRole("group", {
    name: /^Voltage sample inspector/,
  })
  await inspector.focus()
  await page.keyboard.press("Home")
  await expect(
    page.getByRole("button", { name: "Toggle V(VOUT)", exact: true }),
  ).toContainText("0 V")
  await expect(page.locator('[data-cursor="sample"]')).toHaveCount(2)
  await page.keyboard.press("End")
  await expect(
    page.getByLabel("Voltage sample coordinate", { exact: true }),
  ).toContainText("4 ms")
  await page.keyboard.press("ArrowLeft")
  await expect(
    page.getByLabel("Voltage sample coordinate", { exact: true }),
  ).toContainText("3 ms")
  await page.keyboard.press("Escape")
  await expect(page.locator('[data-cursor="sample"]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test("trace toggles preserve scales and remain reachable when every trace is hidden", async ({
  page,
}) => {
  await page.goto("/")
  const path = page.locator('path[data-series-id="voltage-graph-vout"]')
  const original = await path.getAttribute("d")
  await page
    .getByRole("button", { name: "Toggle I(LOAD_CURRENT)", exact: true })
    .click()
  await expect(path).toHaveAttribute("d", original!)
  await page
    .getByRole("button", { name: "Toggle I(LOAD_CURRENT)", exact: true })
    .click()
  await page
    .getByRole("button", { name: "Toggle V(VOUT)", exact: true })
    .click()
  await expect(page.getByRole("status")).toContainText("All traces hidden")
  await page
    .getByRole("button", { name: "Toggle V(VOUT)", exact: true })
    .focus()
  await page.keyboard.press("Enter")
  await expect(path).toHaveAttribute("d", original!)
})

test("clicking holds a sample without adding a permanent inspector panel", async ({
  page,
}) => {
  await page.goto("/")
  const chart = page.getByRole("img", { name: "Voltage versus Time" })
  const bounds = (await chart.boundingBox())!
  await chart.click({ position: { x: bounds.width * 0.5, y: 75 } })
  const value = await page
    .getByLabel("Voltage sample coordinate", { exact: true })
    .textContent()
  await page.mouse.move(1, 1)
  await expect(
    page.getByLabel("Voltage sample coordinate", { exact: true }),
  ).toHaveText(value!)
  await page
    .getByRole("button", { name: "Clear voltage sample", exact: true })
    .click()
  await expect(
    page.getByLabel("Voltage sample coordinate", { exact: true }),
  ).toHaveCount(0)
})

test("wheel and drag keep geometry and scales fixed", async ({ page }) => {
  await page.goto("/")
  const chart = page.getByRole("img", { name: "Voltage versus Time" })
  const box = await chart.getAttribute("viewBox")
  const original = await page
    .locator('path[data-series-id="voltage-graph-vout"]')
    .getAttribute("d")
  const bounds = (await chart.boundingBox())!
  await page.mouse.move(bounds.x + 120, bounds.y + 80)
  await page.mouse.wheel(0, -200)
  await page.mouse.down()
  await page.mouse.move(bounds.x + 230, bounds.y + 90)
  await page.mouse.up()
  await expect(chart).toHaveAttribute("viewBox", box!)
  await expect(
    page.locator('path[data-series-id="voltage-graph-vout"]'),
  ).toHaveAttribute("d", original!)
})

test("simulation and AC selectors appear only for the applicable results", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Example", { exact: true }).selectOption("all")
  await page
    .getByLabel("Simulation", { exact: true })
    .selectOption("simulation_experiment_ac_decade_sweep")
  await expect(
    page.getByRole("img", { name: "Phase versus Frequency" }),
  ).toBeVisible()
  await page.getByRole("group", { name: /^Voltage sample inspector/ }).focus()
  await page.keyboard.press("End")
  await page.getByLabel("AC view", { exact: true }).selectOption("phase")
  await expect(
    page.getByRole("img", { name: "Voltage versus Frequency" }),
  ).toHaveCount(0)
  await expect(
    page.getByLabel("Phase sample coordinate", { exact: true }),
  ).toContainText("1 MHz")
  await page
    .getByLabel("Simulation", { exact: true })
    .selectOption("simulation_experiment_dc_operating_point")
  await expect(
    page.getByRole("table", { name: "DC operating points" }),
  ).toContainText("1.2 A")
  await expect(page.locator(".simv svg")).toHaveCount(0)
})

test("scope metadata stays on labels and readouts use physical units", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Example", { exact: true }).selectOption("scope")
  await expect(
    page.getByRole("button", { name: "Toggle VO", exact: true }),
  ).toHaveAttribute("title", /50 mV\/div/)
  await page
    .getByRole("group", { name: /^Oscilloscope sample inspector/ })
    .focus()
  await page.keyboard.press("Home")
  await expect(
    page.getByRole("button", { name: "Toggle VO", exact: true }),
  ).toContainText("3.25 V")
})

test("eye results retain separate windows and original sample metadata", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Open Circuit JSON", { exact: true }).setInputFiles({
    name: "channel-regression.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(channelCircuit)),
  })
  await page.getByLabel("Result", { exact: true }).selectOption("receiver-eye")
  await expect(
    page.locator('path[data-series-id="receiver-recording"]'),
  ).toHaveCount(42)
  await expect(
    page.getByRole("button", { name: /Toggle DQ0/ }),
  ).toHaveAttribute("title", /2,001 samples · 42 eye windows/)
  await expect(page.locator(".simv [data-cursor]")).toHaveCount(0)
})

test("CSV is a host action and retains all 200,001 original samples", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByLabel("Example", { exact: true }).selectOption("large")
  await expect(
    page.locator(".simv").getByRole("button", { name: /Export/ }),
  ).toHaveCount(0)
  await expect(
    page.getByRole("button", { name: "Toggle VOUT", exact: true }),
  ).toHaveAttribute("title", /200,001 samples/)
  const d = await page.locator('path[data-series-id="vout"]').getAttribute("d")
  expect(d).not.toMatch(/NaN|Infinity/)
  expect(d!.split("L").length).toBeLessThan(5000)
  await page.getByText("Demo options", { exact: true }).click()
  const downloading = page.waitForEvent("download")
  await page.getByRole("button", { name: "Export CSV", exact: true }).click()
  const csv = await readFile((await (await downloading).path())!, "utf8")
  expect(csv.trimEnd().split("\r\n")).toHaveLength(200002)
})

for (const width of [320, 390, 768]) {
  test(`fits a ${width}px host without a separate mobile interface`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto("/")
    // Native select sizing differs by platform; keep long fixture names contained.
    if (width === 320)
      await page.locator(".demo-controls").evaluate((element) => {
        ;(element as HTMLElement).style.fontSize = "16px"
      })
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
    expect(
      await chart
        .locator("text")
        .first()
        .evaluate((element) => parseFloat(getComputedStyle(element).fontSize)),
    ).toBeGreaterThanOrEqual(11)
    await page.getByLabel("Example", { exact: true }).selectOption("ac")
    await page.getByLabel("AC view", { exact: true }).selectOption("phase")
    const ticks = await page
      .locator('[data-axis="x"]')
      .evaluateAll((elements) =>
        elements.map((element) => {
          const box = element.getBoundingClientRect()
          return { left: box.left, right: box.right }
        }),
      )
    for (let i = 1; i < ticks.length; i++)
      expect(ticks[i]!.left).toBeGreaterThan(ticks[i - 1]!.right)
  })
}

test("embedded viewers keep independent state, host sizing and theme", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1000, height: 700 })
  await page.goto("/?embedded")
  const viewers = page.locator(".simv")
  await expect(viewers).toHaveCount(2)
  await expect(viewers.nth(1).getByRole("combobox")).toHaveCount(0)
  await page.getByText("Demo options", { exact: true }).click()
  await page.getByLabel("Host theme").selectOption("dark")
  await expect(viewers.nth(0)).toHaveAttribute("data-theme", "light")
  await expect(viewers.nth(1)).toHaveAttribute("data-theme", "dark")
  await viewers
    .nth(0)
    .getByRole("button", { name: "Toggle V(VOUT)", exact: true })
    .click()
  await expect(
    viewers.nth(0).locator('path[data-series-id="voltage-graph-vout"]'),
  ).toHaveCount(0)
  await expect(viewers.nth(1).locator("path[data-series-id]")).toHaveCount(4)
  const original = await viewers
    .nth(1)
    .locator(".simv-plot svg")
    .first()
    .getAttribute("viewBox")
  await viewers.nth(1).evaluate((element) => {
    ;(element as HTMLElement).style.width = "300px"
  })
  await expect
    .poll(() =>
      viewers.nth(1).locator(".simv-plot svg").first().getAttribute("viewBox"),
    )
    .not.toBe(original)
})

test("hosts own appearance and can omit every selector", async ({ page }) => {
  await page.goto("/")
  await page.getByLabel("Example", { exact: true }).selectOption("ac")
  await page.getByText("Demo options", { exact: true }).click()
  await page.getByLabel("Viewer selectors", { exact: true }).uncheck()
  await expect(page.locator(".simv select")).toHaveCount(0)
  await page.getByLabel("Host theme").selectOption("dark")
  await expect(page.locator(".simv")).toHaveAttribute("data-theme", "dark")
  const path = page.locator("path[data-series-id]").first()
  const original = await path.getAttribute("d")
  await page.getByLabel("Grid", { exact: true }).uncheck()
  await expect(path).toHaveAttribute("d", original!)
})

test("empty, malformed and replacement documents remain distinct", async ({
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
  ] as const)
    await upload.setInputFiles({
      name: `${name}.json`,
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(circuit)),
    })
  await expect(
    page.getByRole("table", { name: "DC operating points" }),
  ).toBeVisible()
  await expect(page.getByRole("alert")).toHaveCount(0)
})

for (const theme of ["light", "dark"] as const) {
  test(`${theme} component passes automated WCAG AA checks`, async ({
    page,
  }) => {
    await page.goto("/")
    if (theme === "dark") {
      await page.getByText("Demo options", { exact: true }).click()
      await page.getByLabel("Host theme").selectOption("dark")
    }
    await page.getByRole("group", { name: /^Voltage sample inspector/ }).focus()
    await page.keyboard.press("Home")
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze()
    expect(results.violations).toEqual([])
  })
}
