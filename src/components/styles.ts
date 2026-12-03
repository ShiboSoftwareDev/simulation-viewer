export const styles = `
.simv { --simv-bg:#ffffff; --simv-text:#172033; --simv-muted:#596579; --simv-grid:#e8edf3; --simv-surface:#f6f8fb; --simv-border:#dce3ec; box-sizing:border-box; min-width:0; width:100%; color:var(--simv-text); background:var(--simv-bg); font:14px/1.5 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; border:1px solid var(--simv-border); border-radius:12px; overflow:auto; }
.simv *, .simv *::before, .simv *::after { box-sizing:border-box; }
.simv button, .simv select { font:inherit; color:inherit; }
.simv button:focus-visible, .simv select:focus-visible, .simv [tabindex]:focus-visible { outline:2px solid #2563eb; outline-offset:3px; }
.simv-toolbar { display:flex; align-items:center; flex-wrap:wrap; gap:12px; padding:16px 20px; border-bottom:1px solid var(--simv-border); }
.simv-toolbar label { display:flex; align-items:center; flex-wrap:wrap; gap:7px; font-size:12px; color:var(--simv-muted); min-width:0; }
.simv-toolbar select { border:1px solid var(--simv-border); border-radius:6px; background:var(--simv-bg); padding:6px 26px 6px 9px; max-width:100%; min-width:0; }
.simv-name { flex:1; min-width:100px; font-weight:650; overflow-wrap:anywhere; }
.simv-content { padding:16px 20px 20px; }
.simv-chart { min-width:0; margin-bottom:16px; }
.simv-chart-heading { display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:4px 16px; padding:0 4px; }
.simv h3 { font-size:14px; margin:0; font-weight:650; }
.simv-chart-heading span { font-size:11px; color:var(--simv-muted); }
.simv-plot { position:relative; min-width:0; border-radius:5px; }
.simv-plot svg { display:block; overflow:visible; font-family:inherit; cursor:default; }
.simv-plot svg text { fill:var(--simv-muted); }
.simv-readout { position:absolute; top:24px; right:24px; display:flex; flex-direction:column; max-width:calc(100% - 40px); max-height:75%; overflow:auto; padding:9px 12px; border:1px solid var(--simv-border); border-radius:7px; background:var(--simv-bg); box-shadow:0 2px 8px #17203312; font-size:12px; pointer-events:none; overflow-wrap:anywhere; }
.simv-readout strong { color:var(--simv-muted); margin-bottom:3px; }
.simv-legend { display:flex; flex-wrap:wrap; gap:8px; border-top:1px solid var(--simv-border); padding-top:14px; }
.simv-legend button { display:flex; align-items:flex-start; gap:8px; text-align:left; padding:8px 10px; background:var(--simv-bg); border:1px solid var(--simv-border); border-radius:7px; cursor:pointer; max-width:100%; min-width:0; }
.simv-legend button[aria-pressed=false] { background:var(--simv-surface); }
.simv-legend button[aria-pressed=false] .simv-label { text-decoration:line-through; }
.simv-legend .simv-swatch { width:10px; height:10px; border-radius:50%; flex-shrink:0; margin-top:5px; }
.simv-label { display:block; overflow-wrap:anywhere; }
.simv-detail { display:block; font-size:11px; color:var(--simv-muted); }
.simv-message { min-height:220px; display:grid; align-content:center; justify-items:center; text-align:center; gap:8px; padding:24px; overflow-wrap:anywhere; }
.simv-message p { margin:0; color:var(--simv-muted); max-width:52ch; }
.simv-message[role=alert] { color:#b91c1c; }
.simv-notice { padding:10px 12px; margin:0 0 12px; border:1px solid #e9d7a2; background:#fff9e9; border-radius:6px; color:#744512; font-size:12px; }
.simv-table { width:100%; border-collapse:collapse; font-size:13px; margin-bottom:16px; table-layout:fixed; }
.simv-table th { color:var(--simv-muted); font-size:11px; text-align:left; font-weight:600; text-transform:uppercase; letter-spacing:.04em; }
.simv-table th, .simv-table td { padding:10px 8px; border-bottom:1px solid var(--simv-border); overflow-wrap:anywhere; }
.simv-table td:last-child, .simv-table th:last-child { text-align:right; font-variant-numeric:tabular-nums; }
@media(max-width:480px) { .simv-toolbar { padding:12px; gap:10px; } .simv-content { padding:12px 6px; } .simv-chart-heading { padding:0 8px; } .simv-toolbar label { width:100%; } .simv-toolbar select { flex:1; } .simv-legend { padding:12px 6px 0; } }
`
