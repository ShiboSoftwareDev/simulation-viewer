export const styles = `
.simv { --simv-bg:#fff; --simv-plot-bg:#fff; --simv-text:#242a32; --simv-muted:#636d79; --simv-grid:#edf0f3; --simv-zero:#d7dde4; --simv-surface:#f7f8fa; --simv-hover:#eef1f5; --simv-border:#e0e4e9; --simv-accent:#285cba; --simv-selection:#4477cc0a; --simv-active:#eaf0fb; color-scheme:light; box-sizing:border-box; min-width:0; min-height:320px; width:100%; color:var(--simv-text); background:var(--simv-bg); font:12px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; border:1px solid var(--simv-border); border-radius:8px; overflow:hidden; position:relative; isolation:isolate; }
.simv[data-theme=dark] { --simv-bg:#14181e; --simv-plot-bg:#14181e; --simv-text:#e2e7ed; --simv-muted:#98a3b1; --simv-grid:#242b34; --simv-zero:#3d4755; --simv-surface:#1a1f26; --simv-hover:#272e38; --simv-border:#303741; --simv-accent:#94baff; --simv-selection:#7faaff0a; --simv-active:#263449; color-scheme:dark; }
.simv *, .simv *::before, .simv *::after { box-sizing:border-box; }
.simv button, .simv select, .simv input { font:inherit; color:inherit; }
.simv button, .simv summary { -webkit-tap-highlight-color:transparent; }
.simv button { cursor:pointer; }
.simv button:disabled { cursor:default; opacity:.45; }
.simv button:focus-visible, .simv select:focus-visible, .simv input:focus-visible, .simv [tabindex]:focus-visible, .simv summary:focus-visible { outline:2px solid var(--simv-accent); outline-offset:-2px; border-radius:4px; }
.simv h3 { margin:0; font-size:12px; font-weight:600; }
.simv .simv-icon { width:18px; height:18px; flex:none; display:block; }
.simv-workspace { height:100%; display:flex; flex-direction:column; min-width:0; }
.simv-toolbar { display:flex; align-items:center; gap:8px; min-height:52px; padding:8px 12px; border-bottom:1px solid var(--simv-border); flex:none; background:var(--simv-bg); position:relative; z-index:4; }
.simv-selectors { display:flex; gap:8px; align-items:center; min-width:0; flex:1; }
.simv-selectors select { background:var(--simv-bg); border:1px solid transparent; border-radius:4px; padding:7px 22px 7px 8px; max-width:240px; min-width:0; font-weight:550; text-overflow:ellipsis; }
.simv-selectors select:hover { background:var(--simv-hover); border-color:var(--simv-border); }
.simv-selectors .simv-ac-view { font-weight:400; color:var(--simv-muted); max-width:176px; border-color:var(--simv-border); }
.simv-name { font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; padding:0 4px; }
.simv-tools { display:flex; align-items:center; gap:8px; margin-left:auto; flex:none; }
.simv-button { border:1px solid var(--simv-border); background:var(--simv-bg); border-radius:5px; padding:6px 10px; min-height:32px; display:inline-flex; align-items:center; justify-content:center; gap:7px; text-decoration:none; white-space:nowrap; }
.simv-button:hover, .simv-segment button:hover { background:var(--simv-hover); }
.simv-icon-button { width:32px; padding:6px; }
.simv-segment { display:flex; border:1px solid var(--simv-border); padding:2px; background:var(--simv-surface); border-radius:6px; gap:2px; }
.simv-segment button { display:flex; gap:5px; align-items:center; justify-content:center; border:1px solid transparent; background:transparent; color:var(--simv-muted); padding:3px 8px; min-height:26px; border-radius:4px; white-space:nowrap; }
.simv-segment button[aria-pressed=true] { color:var(--simv-text); background:var(--simv-bg); border-color:var(--simv-border); box-shadow:0 1px 2px #00000008; }
.simv-display { position:relative; }
.simv-display summary { list-style:none; cursor:pointer; }
.simv-display summary::-webkit-details-marker { display:none; }
.simv-popover { position:absolute; top:42px; right:0; width:228px; background:var(--simv-bg); border:1px solid var(--simv-border); padding:16px; border-radius:7px; box-shadow:0 8px 28px #0002; z-index:10; }
.simv-popover h3 { margin-bottom:16px; }
.simv-field-label { display:block; color:var(--simv-muted); margin-bottom:7px; font-size:11px; }
.simv-popover .simv-segment button { flex:1; }
.simv-grid-option { display:flex; align-items:center; gap:8px; margin-top:18px; }
.simv input[type=checkbox] { accent-color:var(--simv-accent); }
.simv-popover p { font-size:11px; color:var(--simv-muted); margin:16px 0 0; border-top:1px solid var(--simv-border); padding-top:12px; }
.simv-analysis-heading { display:flex; justify-content:space-between; align-items:center; gap:16px; padding:9px 16px; min-height:36px; border-bottom:1px solid var(--simv-border); color:var(--simv-muted); font-size:11px; flex:none; }
.simv-analysis-kind { font-weight:500; color:var(--simv-text); }
.simv-body { flex:1; min-height:0; display:flex; position:relative; }
.simv-sidebar { width:258px; flex:none; display:flex; flex-direction:column; min-height:0; border-right:1px solid var(--simv-border); background:var(--simv-surface); }
.simv-sidebar-heading { display:flex; align-items:center; justify-content:space-between; padding:13px 16px 11px; min-height:46px; }
.simv-sidebar-heading h3 { display:flex; align-items:center; gap:7px; }
.simv-sidebar-heading h3 span { color:var(--simv-muted); font-size:11px; font-weight:400; }
.simv-text-button { border:0; background:transparent; color:var(--simv-accent) !important; padding:2px 0; font-size:11px !important; }
.simv-text-button:hover:not(:disabled) { text-decoration:underline; }
.simv-search { display:flex; align-items:center; gap:7px; border:1px solid var(--simv-border); background:var(--simv-bg); border-radius:5px; margin:0 14px 15px; padding:6px 8px; color:var(--simv-muted); }
.simv-search .simv-icon { width:15px; height:15px; }
.simv-search input { width:100%; min-width:0; background:transparent; border:0; outline:none; padding:0; font-size:11px; }
.simv-search:focus-within { outline:2px solid var(--simv-accent); outline-offset:1px; }
.simv-search input::placeholder { color:var(--simv-muted); opacity:1; }
.simv .simv-search input:focus-visible { outline:none; }
.simv-signal-list { overflow:auto; flex:1; min-height:100px; padding-bottom:18px; }
.simv-signal-group + .simv-signal-group { margin-top:18px; }
.simv-signal-group-heading { display:flex; justify-content:space-between; color:var(--simv-muted); font-size:10px; letter-spacing:.025em; padding:0 16px 7px; }
.simv-signal { display:flex; align-items:center; gap:9px; padding:3px 12px 3px 16px; border-left:2px solid transparent; min-height:39px; }
.simv-signal:hover { background:var(--simv-hover); }
.simv-signal[data-selected=true] { background:var(--simv-active); border-left-color:var(--signal-color); }
.simv-visibility { flex:none; width:15px; height:15px; display:flex; align-items:center; justify-content:center; padding:0; border:1px solid var(--signal-color); background:var(--signal-color); color:#fff !important; border-radius:3px; }
.simv-visibility .simv-icon { width:13px; height:13px; stroke-width:2; }
.simv-visibility[aria-pressed=false] { background:transparent; border-color:var(--simv-muted); }
.simv-signal-select { flex:1; min-width:0; display:flex; align-items:center; justify-content:space-between; gap:8px; text-align:left; padding:7px 0; border:0; background:transparent; }
.simv-signal-name { font-weight:500; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:12px; }
.simv-signal-value { font:11px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace; white-space:nowrap; flex:none; }
.simv-signal[data-hidden=true] .simv-signal-select { color:var(--simv-muted); }
.simv-no-match { padding:0 16px; color:var(--simv-muted); overflow-wrap:anywhere; }
.simv-signal-details { padding:16px; border-top:1px solid var(--simv-border); }
.simv-selected-heading { display:flex; align-items:center; gap:8px; margin-bottom:14px; }
.simv-selected-heading strong { font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.simv-selected-heading .simv-text-button { margin-left:auto; }
.simv-trace-line { display:inline-block; width:13px; height:2px; flex:none; vertical-align:middle; }
.simv-signal-details dl { margin:0; display:grid; gap:6px; font-size:11px; }
.simv-signal-details dl div { display:flex; align-items:baseline; justify-content:space-between; gap:12px; }
.simv-signal-details dt { color:var(--simv-muted); }
.simv-signal-details dd { margin:0; font-family:ui-monospace,SFMono-Regular,Consolas,monospace; text-align:right; overflow-wrap:anywhere; }
.simv-shortcuts { display:grid; gap:5px; padding:13px 16px; border-top:1px solid var(--simv-border); font-size:10px; color:var(--simv-muted); }
.simv-shortcuts span { display:flex; align-items:center; gap:4px; }
.simv-shortcuts kbd { font:10px ui-monospace,SFMono-Regular,Consolas,monospace; border:1px solid var(--simv-border); border-radius:3px; padding:0 3px; min-width:17px; text-align:center; background:var(--simv-bg); }
.simv-main { display:flex; flex-direction:column; flex:1; min-width:0; min-height:0; }
.simv-plots { position:relative; display:flex; flex-direction:column; flex:1; min-height:0; overflow:auto; padding:0 12px; }
.simv-chart { display:flex; flex-direction:column; flex:1; min-height:234px; min-width:0; padding:14px 0 8px; }
.simv-chart + .simv-chart { border-top:1px solid var(--simv-border); }
.simv-chart-heading { display:flex; align-items:baseline; justify-content:space-between; gap:10px; padding:0 12px 10px; }
.simv-chart-heading h3 { font-weight:550; }
.simv-chart-heading span { color:var(--simv-muted); font-size:10px; }
.simv-plot { position:relative; min-height:180px; min-width:0; flex:1; }
.simv-plot svg { display:block; overflow:hidden; font-family:ui-monospace,SFMono-Regular,Consolas,monospace; cursor:default; touch-action:pan-y; }
.simv-plot svg text { fill:var(--simv-muted); }
.simv-plot svg .simv-axis-unit { font-weight:600; }
.simv-cursor line { stroke:var(--simv-accent); stroke-width:1; }
.simv-cursor rect { fill:var(--simv-accent); }
.simv-cursor text { fill:var(--simv-bg) !important; font:600 10px/1 ui-monospace,monospace; }
.simv-cursor-b line { stroke:var(--simv-cursor-b); }
.simv-cursor-b rect { fill:var(--simv-cursor-b); }
.simv-pane-empty, .simv-all-hidden { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; gap:12px; color:var(--simv-muted); pointer-events:none; }
.simv-pane-empty { background:var(--simv-bg); opacity:.9; font-size:11px; }
.simv-all-hidden { background:var(--simv-bg); opacity:.98; flex-direction:column; pointer-events:auto; }
.simv-all-hidden strong { color:var(--simv-text); font-weight:500; }
.simv-measurements { flex:none; display:flex; align-items:center; gap:24px; min-height:66px; border-top:1px solid var(--simv-border); padding:10px 20px; background:var(--simv-surface); flex-wrap:wrap; }
.simv-inspect-hint { display:flex; align-items:center; flex-wrap:wrap; gap:8px; color:var(--simv-muted); font-size:11px; }
.simv-hint-secondary { margin-left:10px; color:var(--simv-muted); font-size:10px; }
.simv-cursor-reading { display:flex; align-items:center; gap:9px; }
.simv-cursor-reading span, .simv-measurement-value { display:flex; flex-direction:column; }
.simv-measurements small { color:var(--simv-muted); font-size:10px; max-width:160px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.simv-measurements b { font:500 12px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace; white-space:nowrap; }
.simv-cursor-tag { width:23px; height:25px; border:1px solid var(--simv-border); color:var(--simv-accent) !important; background:var(--simv-bg); border-radius:4px; font:600 11px ui-monospace,monospace !important; padding:0; }
.simv .simv-cursor-tag:disabled { opacity:1; }
.simv-cursor-tag[data-active=true] { border-color:var(--simv-accent); box-shadow:0 0 0 2px var(--simv-selection); }
.simv-cursor-tag-b { color:var(--simv-cursor-b) !important; }
.simv-clear { margin-left:auto; color:var(--simv-muted) !important; }
.simv-statusbar { flex:none; display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:29px; padding:5px 14px; border-top:1px solid var(--simv-border); font-size:10px; color:var(--simv-muted); }
.simv-status-separator { padding:0 8px; }
.simv-operating { flex:1; padding:32px; overflow:auto; }
.simv-table-heading { margin-bottom:24px; }
.simv-table-heading h3 { font-size:15px; font-weight:550; }
.simv-table-heading p { color:var(--simv-muted); margin:6px 0 0; }
.simv-table { width:100%; border-collapse:collapse; font-size:12px; table-layout:fixed; }
.simv-table th { color:var(--simv-muted); font-size:11px; text-align:left; font-weight:500; background:var(--simv-surface); }
.simv-table th, .simv-table td { padding:13px 16px; border-bottom:1px solid var(--simv-border); overflow-wrap:anywhere; }
.simv-table th:first-child { border-radius:4px 0 0 4px; width:48%; }
.simv-table td:first-child .simv-trace-line { margin-right:12px; }
.simv-table td:nth-child(2) { color:var(--simv-muted); }
.simv-table td:last-child, .simv-table th:last-child { text-align:right; font-variant-numeric:tabular-nums; }
.simv-table td:last-child { font:13px ui-monospace,SFMono-Regular,Consolas,monospace; }
.simv-message { height:100%; min-height:240px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:12px; padding:32px; overflow-wrap:anywhere; }
.simv-message strong { font-weight:550; font-size:14px; }
.simv-message p { margin:0; color:var(--simv-muted); max-width:52ch; }
.simv-message-mark { display:flex; align-items:center; justify-content:center; border:1px solid var(--simv-border); background:var(--simv-surface); color:var(--simv-muted); width:38px; height:38px; border-radius:8px; font-size:24px; margin-bottom:6px; }
.simv-message[role=alert] strong { color:#c44e4e; }
.simv-notice { padding:10px 16px; margin:0; border-bottom:1px solid var(--simv-border); color:var(--simv-text); background:var(--simv-surface); font-size:11px; }
.simv-backdrop { position:absolute; inset:0; border:0; background:#080e1870; z-index:7; }
.simv-workspace[data-narrow=true] .simv-toolbar { flex-wrap:wrap; padding:8px; gap:6px; }
.simv-workspace[data-narrow=true] .simv-selectors { flex-wrap:wrap; gap:3px; }
.simv-workspace[data-narrow=true] .simv-selectors select { max-width:100%; flex:1; }
.simv-workspace[data-narrow=true] .simv-tools { width:100%; justify-content:flex-end; padding-top:6px; border-top:1px solid var(--simv-border); margin-top:2px; }
.simv-workspace[data-narrow=true] .simv-tools .simv-segment { margin-right:auto; }
.simv-workspace[data-narrow=true] .simv-analysis-heading { padding:8px 12px; gap:8px; flex-wrap:wrap; }
.simv-workspace[data-narrow=true] .simv-sidebar { position:absolute; left:0; top:0; bottom:0; z-index:8; width:min(290px,calc(100% - 32px)); box-shadow:8px 0 24px #0002; }
.simv-workspace[data-narrow=true] .simv-sidebar-heading { padding-top:10px; padding-bottom:10px; }
.simv-workspace[data-narrow=true] .simv-signal { min-height:44px; }
.simv-workspace[data-narrow=true] .simv-visibility { position:relative; }
.simv-workspace[data-narrow=true] .simv-visibility:before { content:""; position:absolute; inset:-15px; }
.simv-workspace[data-narrow=true] .simv-shortcuts { display:none; }
.simv-workspace[data-narrow=true] .simv-measurements { padding:12px; gap:12px 20px; min-height:66px; }
.simv-workspace[data-narrow=true] .simv-hint-secondary { display:none; }
.simv-workspace[data-narrow=true] .simv-plots { padding:0 4px; }
.simv-workspace[data-narrow=true] .simv-statusbar { font-size:10px; padding:6px 10px; }
.simv-workspace[data-narrow=true] .simv-statusbar > span:last-child { display:none; }
.simv-workspace[data-narrow=true] .simv-operating { padding:20px 12px; }
.simv-workspace[data-narrow=true] .simv-table th, .simv-workspace[data-narrow=true] .simv-table td { padding:12px 8px; }
.simv { --simv-cursor-b:#7d52a5; container-type:inline-size; font-size:13px; display:flex; flex-direction:column; }
.simv[data-theme=dark] { --simv-cursor-b:#c39be5; }
.simv-signal-toggle-label { display:none; }
.simv-workspace[data-narrow=true] .simv-toolbar > .simv-icon-button { width:auto; padding:6px 8px; }
.simv-workspace[data-narrow=true] .simv-signal-toggle-label { display:inline; }
.simv-workspace { flex:1; min-height:0; }
.simv-message { height:auto; flex:1; min-height:0; }
.simv-sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
.simv h3 { font-size:13px; }
.simv-signal-group-heading, .simv-chart-heading span, .simv-measurements small, .simv-shortcuts { font-size:11px; }
.simv-signal-value, .simv-search input { font-size:12px; }
.simv-signal-select { gap:6px; }
.simv-signal-name { font-size:12px; }
.simv-chart-heading { padding-bottom:12px; }
@container(max-width:400px) { .simv-export span { display:none; } .simv-export { width:32px; padding:6px; } .simv-analysis-heading > span:last-child { font-size:10px; } }
@media(prefers-reduced-motion:no-preference) { .simv-button, .simv-segment button, .simv-signal { transition:background-color .12s; } }
`
