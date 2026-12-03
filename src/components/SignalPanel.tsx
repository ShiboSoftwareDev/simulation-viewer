import {
  useMemo,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react"
import type { SimulationData, SimulationSeries } from "../data/types"
import { Icon } from "./Icon"
import { findNearestSample, readValue } from "./measurements"

const count = (value: number): string => value.toLocaleString("en-US")

export function SignalPanel({
  data,
  series,
  selected,
  visible,
  hidden,
  query,
  setQuery,
  setSelectedId,
  setHidden,
  cursorA,
  canInspect,
  narrow,
  panelRef,
  searchRef,
  closePanel,
  toggle,
}: {
  data: SimulationData
  series: SimulationSeries[]
  selected?: SimulationSeries
  visible: ReadonlySet<string>
  hidden: ReadonlySet<string>
  query: string
  setQuery: (query: string) => void
  setSelectedId: (id: string) => void
  setHidden: Dispatch<SetStateAction<ReadonlySet<string>>>
  cursorA: number | null
  canInspect: boolean
  narrow: boolean
  panelRef: RefObject<HTMLElement | null>
  searchRef: RefObject<HTMLInputElement | null>
  closePanel: () => void
  toggle: (id: string) => void
}): React.JSX.Element {
  const groups = useMemo(() => {
    const map = new Map<string, SimulationSeries[]>()
    for (const entry of series) {
      const key = entry.scope
        ? "Scope channels"
        : entry.quantity === "current"
          ? "Current"
          : entry.quantity === "phase"
            ? "Phase"
            : "Voltage"
      map.set(key, [...(map.get(key) ?? []), entry])
    }
    return [...map]
  }, [series])
  const stats = useMemo(
    () =>
      new Map(
        series.map((entry) => {
          let min = Infinity
          let max = -Infinity
          for (const point of entry.points) {
            min = Math.min(min, point.y)
            max = Math.max(max, point.y)
          }
          return [entry.id, { min, max }]
        }),
      ),
    [series],
  )
  const selectedStats = selected ? stats.get(selected.id) : undefined
  const filtered = series.filter((entry) =>
    entry.label.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <aside
      className="simv-sidebar"
      ref={panelRef}
      role={narrow ? "dialog" : undefined}
      aria-modal={narrow ? true : undefined}
      aria-label="Signals"
    >
      <div className="simv-sidebar-heading">
        <h3>
          Signals <span>{series.length}</span>
        </h3>
        {narrow ? (
          <button
            className="simv-button simv-icon-button"
            aria-label="Close signals"
            onClick={closePanel}
          >
            <Icon name="close" />
          </button>
        ) : (
          <button
            className="simv-text-button"
            onClick={() => setHidden(new Set())}
            disabled={visible.size === series.length}
          >
            Show all
          </button>
        )}
      </div>
      <div className="simv-search">
        <Icon name="search" />
        <input
          ref={searchRef}
          type="search"
          value={query}
          aria-label="Filter signals"
          placeholder="Filter signals…"
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div className="simv-signal-list">
        {groups.map(([name, entries]) => {
          const matching = entries.filter((entry) => filtered.includes(entry))
          return matching.length ? (
            <div className="simv-signal-group" key={name}>
              <div className="simv-signal-group-heading">
                <span>{name}</span>
                <span>{cursorA !== null ? "At A" : "Final value"}</span>
              </div>
              {matching.map((entry) => {
                const point =
                  cursorA !== null && data.kind !== "eye"
                    ? findNearestSample(entry.points, cursorA)
                    : entry.points.at(-1)
                return (
                  <div
                    className="simv-signal"
                    data-selected={selected?.id === entry.id}
                    data-hidden={hidden.has(entry.id)}
                    key={entry.id}
                    style={
                      {
                        "--signal-color": entry.color,
                      } as React.CSSProperties
                    }
                  >
                    <button
                      className="simv-visibility"
                      aria-label={`Show ${entry.label}`}
                      aria-pressed={!hidden.has(entry.id)}
                      title={`Toggle ${entry.label}`}
                      onClick={() => toggle(entry.id)}
                    >
                      {!hidden.has(entry.id) && <Icon name="check" />}
                    </button>
                    <button
                      className="simv-signal-select"
                      aria-label={`Inspect ${entry.label}`}
                      aria-pressed={selected?.id === entry.id}
                      onClick={() => setSelectedId(entry.id)}
                      title={entry.label}
                    >
                      <span className="simv-signal-name">{entry.label}</span>
                      <span className="simv-signal-value">
                        {point && !hidden.has(entry.id)
                          ? readValue(point.y, entry.unit)
                          : "—"}
                      </span>
                    </button>
                  </div>
                )
              })}
            </div>
          ) : null
        })}
        {filtered.length === 0 && (
          <p className="simv-no-match">No signals match “{query}”.</p>
        )}
      </div>
      {selected && (
        <div className="simv-signal-details">
          <div className="simv-selected-heading">
            <span
              className="simv-trace-line"
              style={{ background: selected.color }}
            />
            <strong title={selected.label}>{selected.label}</strong>
            <button
              className="simv-text-button"
              onClick={() =>
                setHidden(
                  new Set(
                    series
                      .filter((entry) => entry.id !== selected.id)
                      .map((entry) => entry.id),
                  ),
                )
              }
            >
              Isolate
            </button>
          </div>
          <dl>
            <div>
              <dt>Samples</dt>
              <dd>{count(selected.points.length)}</dd>
            </div>
            {selected.windows && (
              <div>
                <dt>Eye windows</dt>
                <dd>{count(selected.windows.length)}</dd>
              </div>
            )}
            {selectedStats && Number.isFinite(selectedStats.min) && (
              <>
                <div>
                  <dt>Minimum</dt>
                  <dd>{readValue(selectedStats.min, selected.unit)}</dd>
                </div>
                <div>
                  <dt>Maximum</dt>
                  <dd>{readValue(selectedStats.max, selected.unit)}</dd>
                </div>
              </>
            )}
            {selected.scope && (
              <>
                <div>
                  <dt>Scale</dt>
                  <dd>
                    {readValue(selected.scope.unitsPerDiv, selected.unit)}
                    /div
                  </dd>
                </div>
                <div>
                  <dt>Center</dt>
                  <dd>{readValue(selected.scope.center, selected.unit)}</dd>
                </div>
                <div>
                  <dt>Offset</dt>
                  <dd>{selected.scope.offsetDivs} div</dd>
                </div>
              </>
            )}
          </dl>
          {narrow && (
            <button
              className="simv-text-button"
              disabled={visible.size === series.length}
              onClick={() => setHidden(new Set())}
            >
              Show all signals
            </button>
          )}
        </div>
      )}
      {canInspect && (
        <div className="simv-shortcuts">
          <span>
            <kbd>←</kbd>
            <kbd>→</kbd> Step through samples
          </span>
          <span>
            <kbd>Esc</kbd> Clear cursors
          </span>
        </div>
      )}
    </aside>
  )
}
