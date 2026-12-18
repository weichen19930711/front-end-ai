import { useCallback, useEffect, useRef, useState } from "react";
import * as d3 from "d3";

const MARGIN = { top: 24, right: 16, bottom: 64, left: 44 };
const PLOT_HEIGHT = 340;

const CONTINENTS = [
  "Africa",
  "Antarctica",
  "Asia",
  "Europe",
  "North America",
  "Oceania",
  "South America",
];

export default function UserContinentStackBarChart() {
  const containerRef = useRef(null);
  const [rows, setRows] = useState([]);
  const [countryNames, setCountryNames] = useState([]);
  const [color, setColor] = useState(() => () => "var(--color-primary)");
  const [legend, setLegend] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [width, setWidth] = useState(0);

  const load = useCallback(async () => {
    try {
      const [countriesRes, statsRes] = await Promise.all([
        fetch("/api/countries"),
        fetch("/api/users/stats/by-country"),
      ]);
      if (!countriesRes.ok || !statsRes.ok) {
        setStatus({ type: "error", message: "Failed to load user data." });
        return;
      }

      const countries = await countriesRes.json();
      const stats = await statsRes.json();

      // Map country id -> continent name and country id -> country name.
      const continentById = new Map(countries.map((c) => [c.id, c.continent]));
      const nameById = new Map(countries.map((c) => [c.id, c.name]));

      // Per-continent, per-country user counts (continent -> country -> count).
      const byContinent = new Map();
      for (const item of stats) {
        if (!item.user_count) continue;
        const continent = continentById.get(item.country_id);
        if (!continent) continue;
        const name = nameById.get(item.country_id) ?? `#${item.country_id}`;
        if (!byContinent.has(continent)) byContinent.set(continent, new Map());
        byContinent.get(continent).set(name, item.user_count);
      }

      // Countries that actually have users, sorted by total count desc.
      const totals = new Map();
      for (const counts of byContinent.values()) {
        for (const [name, count] of counts) {
          totals.set(name, (totals.get(name) ?? 0) + count);
        }
      }
      const names = [...totals.keys()].sort(
        (a, b) => totals.get(b) - totals.get(a),
      );

      // One row per continent: { continent, [country]: count }.
      const continentRows = CONTINENTS.filter((c) => byContinent.has(c)).map(
        (continent) => {
          const row = { continent };
          for (const [name, count] of byContinent.get(continent)) {
            row[name] = count;
          }
          return row;
        },
      );

      const scale = d3
        .scaleOrdinal()
        .domain(names)
        .range(
          d3.quantize(
            (t) => d3.interpolateSpectral(t),
            Math.max(names.length, 1),
          ),
        );

      setCountryNames(names);
      setRows(continentRows);
      setColor(() => (name) => scale(name));
      setLegend(
        names.map((name) => ({
          name,
          count: totals.get(name),
          color: scale(name),
        })),
      );
    } catch {
      setStatus({
        type: "error",
        message: "Could not reach the server. Is the backend running?",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      setWidth(entries[0].contentRect.width);
    });
    observer.observe(el);
    setWidth(el.clientWidth);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !width) return;

    d3.select(el).selectAll("*").remove();
    if (rows.length === 0 || countryNames.length === 0) return;

    const innerWidth = Math.max(width - MARGIN.left - MARGIN.right, 0);
    const svgWidth = width;
    const height = PLOT_HEIGHT + MARGIN.top + MARGIN.bottom;
    const innerHeight = PLOT_HEIGHT;

    const svg = d3
      .select(el)
      .append("svg")
      .attr("width", svgWidth)
      .attr("height", height)
      .attr("viewBox", `0 0 ${svgWidth} ${height}`);

    const g = svg
      .append("g")
      .attr("transform", `translate(${MARGIN.left},${MARGIN.top})`);

    const x = d3
      .scaleBand()
      .domain(rows.map((d) => d.continent))
      .range([0, innerWidth])
      .padding(0.3);

    const series = d3
      .stack()
      .keys(countryNames)
      .order(d3.stackOrderDescending)(rows);

    const max = d3.max(series, (s) => d3.max(s, (d) => d[1])) || 0;
    const y = d3.scaleLinear().domain([0, max]).nice().range([innerHeight, 0]);

    g.append("g")
      .call(d3.axisLeft(y).ticks(5))
      .call((axis) => {
        axis.selectAll(".domain").style("stroke", "var(--color-border)");
        axis.selectAll(".tick line").style("stroke", "var(--color-border)");
        axis
          .selectAll(".tick text")
          .style("fill", "var(--color-foreground)")
          .style("font-size", "12px");
      });

    g.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x))
      .call((axis) => {
        axis.selectAll(".domain").style("stroke", "var(--color-border)");
        axis.selectAll(".tick line").style("stroke", "var(--color-border)");
        axis
          .selectAll(".tick text")
          .attr("transform", "rotate(-30)")
          .attr("text-anchor", "end")
          .style("fill", "var(--color-foreground)")
          .style("font-size", "11px");
      });

    // Render each country's segments as stacked rects using d3.stack output.
    for (const s of series) {
      g.append("g")
        .attr("fill", color(s.key))
        .selectAll("rect")
        .data(s)
        .join("rect")
        .attr("x", (d) => x(d.data.continent))
        .attr("y", (d) => y(d[1]))
        .attr("height", (d) => Math.max(y(d[0]) - y(d[1]), 0))
        .attr("width", x.bandwidth())
        .attr("stroke", "var(--color-background)")
        .attr("stroke-width", 1)
        .append("title")
        .text((d) => `${s.key}: ${d[1] - d[0]} users`);
    }

    // Total per continent above each bar.
    g.append("g")
      .selectAll("text.total")
      .data(rows)
      .join("text")
      .attr("class", "total")
      .attr("x", (d) => x(d.continent) + x.bandwidth() / 2)
      .attr(
        "y",
        (d) => y(countryNames.reduce((sum, n) => sum + (d[n] ?? 0), 0)) - 6,
      )
      .attr("text-anchor", "middle")
      .text((d) => countryNames.reduce((sum, n) => sum + (d[n] ?? 0), 0))
      .style("fill", "var(--color-foreground)")
      .style("font-size", "11px")
      .style("font-weight", "600");
  }, [rows, countryNames, color, width]);

  return (
    <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-xs">
      <h3 className="text-lg font-semibold">Users by Continent (Stacked)</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Accumulated user count per continent, broken down by country.
      </p>

      {status && (
        <p className="mt-4 text-sm text-destructive" role="status">
          {status.message}
        </p>
      )}
      {loading && !status && (
        <p className="mt-4 text-sm text-muted-foreground">
          Loading user statistics…
        </p>
      )}
      {!loading && !status && rows.length === 0 && (
        <p className="mt-4 text-sm text-muted-foreground">No users found.</p>
      )}

      <div ref={containerRef} className="mt-4 w-full" />

      {legend.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
          {legend.map((item) => (
            <span
              key={item.name}
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: item.color }}
              />
              {item.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
