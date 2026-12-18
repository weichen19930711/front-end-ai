import { useCallback, useEffect, useRef, useState } from "react";
import * as d3 from "d3";

const MARGIN = { top: 24, right: 24, bottom: 110, left: 44 };
const PLOT_HEIGHT = 320;
const MIN_POINT_SLOT = 44;

export default function UserCountryLineChart() {
  const containerRef = useRef(null);
  const [data, setData] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [width, setWidth] = useState(0);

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

  // Track the container width so the chart stays responsive.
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

  // Render the line chart with D3 whenever data or size changes.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !width) return;

    d3.select(el).selectAll("*").remove();
    if (data.length === 0) return;

    // Give each country a minimum slot width so labels stay readable; the
    // wrapper scrolls horizontally when the chart exceeds the container.
    const innerWidth = Math.max(
      width - MARGIN.left - MARGIN.right,
      data.length * MIN_POINT_SLOT,
    );
    const svgWidth = innerWidth + MARGIN.left + MARGIN.right;
    const height = PLOT_HEIGHT + MARGIN.top + MARGIN.bottom;
    const innerHeight = PLOT_HEIGHT;

    const svg = d3
      .select(el)
      .append("svg")
      .attr("width", svgWidth)
      .attr("height", height);

    const g = svg
      .append("g")
      .attr("transform", `translate(${MARGIN.left},${MARGIN.top})`);

    const x = d3
      .scalePoint()
      .domain(data.map((d) => d.name))
      .range([0, innerWidth])
      .padding(0.5);

    const max = d3.max(data, (d) => d.count) || 0;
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
          .attr("transform", "rotate(-45)")
          .attr("text-anchor", "end")
          .style("fill", "var(--color-foreground)")
          .style("font-size", "11px");
      });

    const line = d3
      .line()
      .x((d) => x(d.name))
      .y((d) => y(d.count))
      .curve(d3.curveMonotoneX);

    g.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "var(--color-primary)")
      .attr("stroke-width", 2)
      .attr("d", line);

    g.append("g")
      .selectAll("circle")
      .data(data)
      .join("circle")
      .attr("cx", (d) => x(d.name))
      .attr("cy", (d) => y(d.count))
      .attr("r", 4)
      .style("fill", "var(--color-primary)")
      .style("stroke", "var(--color-background)")
      .style("stroke-width", 2)
      .append("title")
      .text((d) => `${d.name}: ${d.count} users`);

    g.append("g")
      .selectAll("text.value")
      .data(data)
      .join("text")
      .attr("class", "value")
      .attr("x", (d) => x(d.name))
      .attr("y", (d) => y(d.count) - 12)
      .attr("text-anchor", "middle")
      .text((d) => d.count)
      .style("fill", "var(--color-foreground)")
      .style("font-size", "11px")
      .style("font-weight", "600");
  }, [data, width]);

  return (
    <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-xs">
      <h3 className="text-lg font-semibold">User Distribution by Country</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        User count per country in the database.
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

      <div ref={containerRef} className="mt-4 w-full overflow-x-auto" />
    </div>
  );
}
