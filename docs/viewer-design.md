# Embedding the simulation viewer

The component follows the structure of [SchematicViewer](https://github.com/tscircuit/schematic-viewer/blob/main/lib/components/SchematicViewer.tsx) and [PCBViewer](https://github.com/tscircuit/pcb-viewer/blob/main/src/PCBViewer.tsx): the host owns the surrounding application and the viewer renders its content with contextual controls.

The default single transient result contains plots and inline trace labels. It has no logo, application title, toolbar, sidebar, footer, border, shadow, or rounded frame. Applicable selectors appear for multiple simulations, channel/eye results, or AC view selection. Hosts can disable these with `showControls={false}` and set the corresponding controlled props themselves.

```tsx
<div style={{ height: 500 }}>
  <SimulationViewer
    circuitJson={circuitJson}
    simulationExperimentId={selectedSimulationId}
    acSweepView="both"
    showControls={false}
    theme={theme}
    containerStyle={{ height: "100%" }}
  />
</div>
```

The demo's file picker, theme/grid inputs, and CSV action are host examples outside `SimulationViewer`. `/?embedded` renders two independent instances side by side. The library does not assume a page layout, shared global selection, or ownership of browser storage.

Demo inputs come from the 23 pinned [circuit-to-svg fixtures](../fixtures/README.md), with source links beside the examples. The same fixtures drive the renderer tests. The screenshots below show those upstream inputs.

## Plot interactions

- Trace labels toggle visibility. Hiding a trace preserves scales and leaves the label available to restore it.
- Plots share their x domain and axis margins. Voltage/current remain separate unless the source explicitly declares scope divisions.
- Hover or tap shows recorded sample values beside trace labels. Clicking holds the sample; Clear appears only while a sample is held.
- Left/Right and Home/End step through the focused plot's first visible signal. Escape clears the sample. Keyboard readings are announced.
- Other traces use their own nearest recorded samples without interpolation. Scope readouts retain physical units. Eye windows stay separate and omit sample cursors.
- Theme and grid are props. CSV is a headless data helper for the host. Neither needs a permanent control inside the viewer.

Axes and labels remain actual text at narrow widths. Plots use the available container height, with scrolling when the container cannot accommodate readable plots. There is no image-wide zoom or panning.

## Checks

Browser tests cover bare defaults, conditional selectors, controlled rendering without selectors, independent embedded instances, resizing, keyboard/pointer inspection, stable visibility changes, scope units, eye windows, large recordings, host-side CSV, and automated WCAG AA scans in both themes.

![Default transient viewer](images/transient.png)

![AC viewer](images/ac.png)

![Two embedded instances](images/embedded.png)

![Mobile viewer](images/mobile.png)

![Upstream five-channel scope](images/scope.png)
