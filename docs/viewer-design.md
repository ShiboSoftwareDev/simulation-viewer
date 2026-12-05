# Viewer behavior

The viewer follows the embeddable component boundary of SchematicViewer and PCBViewer. The host owns application navigation, borders, tabs, file input, and export. The component renders saved results and their interactions with a single light appearance.

## Plots and inspection

Voltage and current use separate aligned plots unless scope metadata explicitly maps them to divisions. Trace labels toggle visibility without changing the axis domains. Titles expose original sample counts and scope scale/offset metadata.

Hover, tap, or use the keyboard to inspect recorded samples. Click or tap to hold a reading; selecting another sample moves the pinned reading immediately. Unpin appears beside the first plot's coordinate only while pinned and releases all linked plots. Escape also releases the sample. Enter holds a keyboard reading. Repeated clicks on the same sample keep it pinned. Unpin returns focus to the plot so keyboard inspection can continue. Values appear inline under trace labels. Other traces use their nearest recorded sample without interpolation. AC magnitude and phase share the inspection coordinate.

Plots follow the host dimensions with readable text at small widths. Wheel and drag leave the axes fixed. The viewer has no application branding, navigation, export toolbar, or appearance menu.

## Large recordings

Every original sample remains in the prepared model. SVG geometry alone is reduced: each sample bucket preserves its first/last point and extrema in sample order. Axes, inspection, and CSV use the complete recording.

## Eye diagrams

Eyes consume published `simulation_eye_diagram`, `simulation_pcb_transient_channel_simulation`, `simulation_pcb_driver_receiver_channel`, and `simulation_signal_waveform_result` records. They use each receiver's declared bit rate and offset rather than inferring a clock.

Only complete overlapping two-UI windows within the measurement gate and recording are drawn. Interior adaptive samples are preserved; only window boundaries are interpolated. With no explicit gate, the first two UIs after the channel offset are skipped for settling. Each trace is limited to 10,000 windows. Missing references and excessive requests produce errors; disabled drivers and constant literal patterns are excluded.

Eye plots omit the sample cursor because overlaid windows have ambiguous absolute coordinates. CSV exports the original recording in absolute time.

## Cosmos examples

Every example is a `.fixture.tsx` file. The 23 analog fixtures preserve the [upstream inputs](../examples/data/README.md). Interaction fixtures separately demonstrate controlled selection, multiple embedded viewers, file input, CSV export, and a narrow host. Appearance and state fixtures exercise the corresponding component props.

Styles are scoped to `.simv`. Hosts can override CSS variables such as `--simv-bg`, `--simv-text`, `--simv-muted`, and `--simv-grid` through `containerStyle` or a custom class.
