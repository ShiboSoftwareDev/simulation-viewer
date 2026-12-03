export type IconName =
  | "signals"
  | "download"
  | "settings"
  | "close"
  | "search"
  | "check"
  | "cursor"
  | "measure"
  | "sun"
  | "moon"
  | "wave"

const paths: Record<IconName, string> = {
  signals:
    "M3 4h14v12H3z M8 4v12 M5 7h1 M5 10h1 M5 13h1 M10 10h2l1-3 2 6 1-3h1",
  download: "M10 3v9 m-4-4 4 4 4-4 M4 13v4h12v-4",
  settings: "M3 5h14 M3 10h14 M3 15h14 M7 3v4 M13 8v4 M7 13v4",
  close: "m5 5 10 10 M15 5 5 15",
  search: "M13.5 13.5 17 17 M15 9a6 6 0 1 1-12 0 6 6 0 0 1 12 0",
  check: "m4 10 4 4 8-8",
  cursor: "m5 3 11 8-6 1-2 5z",
  measure: "M5 3v14 M15 3v14 M2 6h6 M12 14h6 M7 10h6",
  sun: "M13.5 10a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0 M10 1v2 M10 17v2 M1 10h2 M17 10h2 M3.6 3.6 1.4 1.4 M15 15l1.4 1.4 M3.6 16.4 1.4-1.4 M15 5l1.4-1.4",
  moon: "M17 12A7 7 0 0 1 8 3a7 7 0 1 0 9 9Z",
  wave: "M1 10h4l3-7 4 14 3-7h4",
}

export function Icon({ name }: { name: IconName }): React.JSX.Element {
  return (
    <svg
      className="simv-icon"
      viewBox="0 0 20 20"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
