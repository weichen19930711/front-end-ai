import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";

const SIZE = 360;
const RADIUS = SIZE / 2 - 8;
const INNER_RADIUS = RADIUS * 0.45;

export default function UserCountryPieChart() {
  const svgRef = useRef(null);
  const [data, setData] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/users/stats/by-country");
      if (!res.ok) {
        setStatus({ type: "error", message: "Failed to load user data." });
        return;
      }
      const stats = await res.json();
      setData(
        stats.map((item) => ({ name: item.country, count: item.user_count })),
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

  const color = useMemo(
    () =>
      d3
        .scaleOrdinal()
        .domain(data.map((d) => d.name))
        .range(d3.quantize(d3.interpolateSinebow, data.length + 1)),
    [data],
  );

  // Render the pie chart with D3 whenever data changes.
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;

    d3.select(el).selectAll("*").remove();
    if (data.length === 0) return;

    const total = d3.sum(data, (d) => d.count);
    if (total <= 0) return;

    const pie = d3
      .pie()
      .sort(null)
      .value((d) => d.count);
    const arc = d3.arc().innerRadius(INNER_RADIUS).outerRadius(RADIUS);
    const arcHover = d3
      .arc()
      .innerRadius(INNER_RADIUS)
      .outerRadius(RADIUS + 6);

    const svg = d3
      .select(el)
      .attr("viewBox", [-SIZE / 2, -SIZE / 2, SIZE, SIZE])
      .attr("width", SIZE)
      .attr("height", SIZE);

    svg
      .append("g")
      .selectAll("path")
      .data(pie(data))
      .join("path")
      .attr("d", arc)
      .attr("fill", (d) => color(d.data.name))
      .attr("stroke", "var(--color-background)")
      .attr("stroke-width", 1)
      .style("cursor", "pointer")
      .on("mouseenter", function () {
        d3.select(this).attr("d", arcHover);
      })
      .on("mouseleave", function () {
        d3.select(this).attr("d", arc);
      })
      .append("title")
      .text(
        (d) =>
          `${d.data.name}: ${d.data.count} users (${d3.format(".1%")(
            d.data.count / total,
          )})`,
      );
  }, [data, color]);

  const total = d3.sum(data, (d) => d.count);

  return (
    <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-xs">
      <h3 className="text-lg font-semibold">Country Share of Users</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Each slice is a country; its arc length shows the user count.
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
      {!loading && !status && data.length === 0 && (
        <p className="mt-4 text-sm text-muted-foreground">No users found.</p>
      )}

      <div className="mt-4 flex flex-col items-center gap-6 md:flex-row md:items-start">
        <svg ref={svgRef} className="shrink-0" />
        {data.length > 0 && (
          <ul className="grid max-h-85 w-full flex-1 grid-cols-1 gap-x-4 gap-y-1 overflow-y-auto text-sm sm:grid-cols-2">
            {data.map((d) => (
              <li key={d.name} className="flex items-center gap-2">
                <span
                  className="inline-block size-3 shrink-0 rounded-xs"
                  style={{ backgroundColor: color(d.name) }}
                />
                <span className="flex-1 truncate">{d.name}</span>
                <span className="tabular-nums text-muted-foreground">
                  {d.count}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!loading && !status && total > 0 && (
        <p className="mt-4 text-xs text-muted-foreground">
          Total users: {total}
        </p>
      )}
    </div>
  );
}
