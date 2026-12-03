# Simulation workspace

The design target is a technical viewer with less clutter. The recording is the main content. A compact toolbar chooses the analysis and inspection mode; a signal panel owns visibility and reference selection; a measurement strip keeps numbers out of the plotted area.

## Reference decisions

These are interaction references, not copied branding or assets.

| Reference | Adopted principle |
| --- | --- |
| [Moku Oscilloscope](https://liquidinstruments.com/products/integrated-instruments/oscilloscope/) | Give the plot most of the workspace; keep channel identity stable. |
| [PicoScope 7](https://www.picotech.com/products/picoscope-7-software) | Compact tool groups and optional configuration instead of a permanent settings dashboard. |
| [Scopy](https://analogdevicesinc.github.io/scopy/plugins/m2k/oscilloscope/) | Hide secondary controls and let the workspace expand when a panel closes. |
| [Surfer](https://surfer-project.org/) and [WaveCrux](https://www.wavecrux.app/about) | Align signal names and values; synchronize cursors and horizontal axes between panes. |
| [Saleae Logic](https://www.saleae.com/support/logic-software/viewing-and-analyzing-data/measurements-timing-markers) | Separate inspection from two-cursor measurement; keep readouts visible without covering traces. |
| [CircuitLab](https://www.circuitlab.com/docs/academy-bodeplot/) | View AC magnitude and phase together on the same frequency domain. |

## Interaction contract

- Visibility, selection, and filtering do different jobs. Filtering never changes the plots. Selecting a name chooses the reference signal. The checkbox hides or shows that signal. Isolate is explicit and reversible with Show all.
- Visibility does not change axes or cause other traces to jump. Plot margins and x domains are shared, including when panes have different units.
- The value column is labeled Final value until a cursor exists, then At A. Scope metadata changes the plotted divisions; measurements and exports retain physical units.
- Hover inspection snaps to the selected visible signal's recorded x coordinates. Clicking holds the sample. Other signal markers and values use their own nearest samples. No interpolated measurement is presented as a recorded sample.
- Compare initializes A and B at recorded samples, shades their interval, and reports signed B − A differences. The A/B buttons choose which cursor moves. These controls also work with a keyboard or touch.
- Switching AC views preserves visibility and cursor positions. Combined AC inspection includes phase at the same selected frequency.
- The display menu contains light/dark appearance and grid visibility. It closes with Escape or an outside click. There are no hardware acquisition controls for saved results.
- The signal panel becomes a modal drawer based on container width, not device detection. Focus enters the search field, stays in the drawer, and returns to its trigger on close.
- Empty, pending, malformed, and externally reported errors have distinct states. Hiding all signals has an immediate recovery action.
- CSV exports all source samples in physical units. Reduced display geometry and scope divisions never enter the exported measurements.

## Visual rules

Use neutral surfaces and subtle separators, with color reserved for signal identity, cursor identity, focus, and selection. Use tabular monospace numbers for axes and measurements. Plot labels remain actual SVG text when the container resizes. Use a single spacing scale, restrained corner radii, and no decorative result cards, marketing headings, gradients, or fabricated metrics.

The light theme supports embedding in existing editors; the dark theme supports extended waveform inspection. The demo is a compact application shell with local file loading and explicitly synthetic examples.

## Validation

Browser coverage includes keyboard inspection, linked cursors, comparisons, stable scales, visibility/isolation/filtering, AC switching, physical scope values, eye windows, full CSV downloads, document replacement, container resizing, and 320/390/768px layouts. Automated axe scans check both themes against WCAG AA rules. Screenshots are reviewed at desktop and mobile sizes; automated scans do not replace manual usability or assistive-technology testing in the eventual host.

![Transient comparison](images/transient.png)

![AC inspection in dark mode](images/ac.png)

![Receiver eye](images/eye.png)

![Mobile workspace](images/mobile.png)
