import { useCallback, useEffect, useRef, useState } from "react";
import * as d3 from "d3";

const MARGIN = { top: 20, right: 24, bottom: 40, left: 44 };
const HEIGHT = 360;

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export default function UserBirthMonthLineChart() {
  const containerRef = useRef(null);
  const [data, setData] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [width, setWidth] = useState(0);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/users/stats/by-month");
      if (!res.ok) {
        setStatus({ type: "error", message: "Failed to load user data." });
        return;
      }
      const stats = await res.json();
      setData(
        stats.map((item) => ({
          month: MONTH_LABELS[Number(item.month) - 1] ?? item.month,
          count: item.user_count,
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
    if (data.length === 0) return;

    const svgWidth = width;
    const svgHeight = HEIGHT;

    const svg = d3
      .select(el)
      .append("svg")
      .attr("width", svgWidth)
      .attr("height", svgHeight)
      .attr("viewBox", `0 0 ${svgWidth} ${svgHeight}`);


    const x = d3
      .scalePoint()
      .domain(data.map((d) => d.month))
      .range([MARGIN.left, svgWidth - MARGIN.right])
      .padding(0.5);

    const max = d3.max(data, (d) => d.count) || 0;
    const y = d3.scaleLinear().domain([0, max]).nice().range([svgHeight - MARGIN.bottom, MARGIN.top]);

    // Horizontal grid lines for easier reading.
    svg.append("g")
        .attr("transform", `translate(${MARGIN.left}, 0)`)
      .call(d3.axisLeft(y).ticks(5))
      .call((axis) => {
        axis.selectAll(".domain").remove();
        axis.selectAll(".tick line").clone()
          .attr("x2", svgWidth - MARGIN.right - MARGIN.left)
          .attr("stroke-opacity", 0.1)
        axis
          .selectAll(".tick text")
          .style("fill", "var(--color-foreground)")
          .style("font-size", "12px");
      });

    svg.append("g")
      .attr("transform", `translate(0,${svgHeight - MARGIN.bottom})`)
      .call(d3.axisBottom(x))
      .call((axis) => {
        axis.selectAll(".domain").style("stroke", "var(--color-border)");
        axis.selectAll(".tick line").style("stroke", "var(--color-border)");
        axis
          .selectAll(".tick text")
          .style("fill", "var(--color-foreground)")
          .style("font-size", "11px");
      });

    const line = d3
      .line()
      .x((d) => x(d.month))
      .y((d) => y(d.count))
      .curve(d3.curveMonotoneX);

    const area = d3
      .area()
      .x((d) => x(d.month))
      .y0(svgHeight - MARGIN.bottom)
      .y1((d) => y(d.count))
      .curve(d3.curveMonotoneX);

    const gradientId = "birth-month-line-gradient";
    svg
      .append("defs")
      .append("linearGradient")
      .attr("id", gradientId)
      .attr("x1", "0")
      .attr("y1", "0")
      .attr("x2", "0")
      .attr("y2", "1")
      .selectAll("stop")
      .data([
        { offset: "0%", opacity: 0.25 },
        { offset: "100%", opacity: 0 },
      ])
      .join("stop")
      .attr("offset", (d) => d.offset)
      .attr("stop-color", "var(--color-primary)")
      .attr("stop-opacity", (d) => d.opacity);

    svg.append("path")
      .datum(data)
      .attr("fill", `url(#${gradientId})`)
      .attr("d", area);

    svg.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "var(--color-primary)")
      .attr("stroke-width", 2.5)
      .attr("stroke-linejoin", "round")
      .attr("d", line);

    svg.append("g")
      .selectAll("circle")
      .data(data)
      .join("circle")
      .attr("cx", (d) => x(d.month))
      .attr("cy", (d) => y(d.count))
      .attr("r", 4)
      .style("fill", "var(--color-primary)")
      .style("stroke", "var(--color-background)")
      .style("stroke-width", 2)
      .append("title")
      .text((d) => `${d.month}: ${d.count} users`);
  }, [data, width]);

  return (
    <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-xs">
      <h3 className="text-lg font-semibold">Birth Month Trend</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        User count per calendar month of birth.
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

      <div ref={containerRef} className="mt-4 w-full" />
    </div>
  );
}
