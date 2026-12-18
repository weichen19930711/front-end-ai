import { useCallback, useEffect, useRef, useState } from "react";
import * as d3 from "d3";

const MARGIN = { top: 24, right: 8, bottom: 110, left: 44 };
const PLOT_HEIGHT = 320;
const MIN_BAR_SLOT = 30;

export default function UserCountryBarChart() {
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
        stats.map((item) => ({ name: item.country, count: item.user_count }))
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

  // Render the bar chart with D3 whenever data or size changes.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !width) return;

    d3.select(el).selectAll("*").remove();
    if (data.length === 0) return;

    // Give each country a minimum slot width so bars and labels stay readable;
    // the wrapper scrolls horizontally when the chart exceeds the container.
    const innerWidth = Math.max(
      width - MARGIN.left - MARGIN.right,
      data.length * MIN_BAR_SLOT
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
      .scaleBand()
      .domain(data.map((d) => d.name))
      .range([0, innerWidth])
      .padding(0.2);

    const max = d3.max(data, (d) => d.count) || 0;
    const y = d3
      .scaleLinear()
      .domain([0, max])
      .nice()
      .range([innerHeight, 0]);

    g.append("g")
      .call(d3.axisLeft(y).ticks(5))
      .call((axis) => {
        axis.selectAll(".domain").style("stroke", "var(--color-border)");
        axis.selectAll(".tick line").style("stroke", "var(--color-border)");
        axis.selectAll(".tick text")
          .style("fill", "var(--color-foreground)")
          .style("font-size", "12px");
      });

    g.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x))
      .call((axis) => {
        axis.selectAll(".domain").style("stroke", "var(--color-border)");
        axis.selectAll(".tick line").style("stroke", "var(--color-border)");
        axis.selectAll(".tick text")
          .attr("transform", "rotate(-45)")
          .attr("text-anchor", "end")
          .style("fill", "var(--color-foreground)")
          .style("font-size", "11px");
      });

    g.append("g")
      .selectAll("rect")
      .data(data)
      .join("rect")
      .attr("x", (d) => x(d.name))
      .attr("y", (d) => y(d.count))
      .attr("width", x.bandwidth())
      .attr("height", (d) => innerHeight - y(d.count))
      .attr("rx", 3)
      .style("fill", "var(--color-primary)");

    g.append("g")
      .selectAll("text")
      .data(data)
      .join("text")
      .attr("x", (d) => x(d.name) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.count) - 6)
      .attr("text-anchor", "middle")
      .text((d) => d.count)
      .style("fill", "var(--color-foreground)")
      .style("font-size", "11px")
      .style("font-weight", "600");
  }, [data, width]);

  return (
    <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-xs">
      <h3 className="text-lg font-semibold">Users by Country</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Number of users per country in the database.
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
