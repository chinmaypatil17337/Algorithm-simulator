import { GanttBlock } from "@/lib/cpu-algorithms";

interface GanttChartProps {
  gantt: GanttBlock[];
  colorMap: Record<string, string>;
}

export default function GanttChart({ gantt, colorMap }: GanttChartProps) {
  const maxTime = gantt.length > 0 ? gantt[gantt.length - 1].end : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex gap-0.5 overflow-x-auto pb-2">
        {gantt.map((block, i) => {
          const width = Math.max(((block.end - block.start) / Math.max(maxTime, 1)) * 100, 4);
          const isIdle = block.pid === "idle";

          return (
            <div
              key={i}
              className={`gantt-block text-primary-foreground rounded-lg ${isIdle ? "bg-muted text-muted-foreground" : colorMap[block.pid] || "bg-primary"}`}
              style={{
                width: `${width}%`,
                minWidth: "2.25rem",
                height: "2.5rem",
                animationDelay: `${i * 50}ms`,
              }}
            >
              {isIdle ? "—" : block.pid}
            </div>
          );
        })}
      </div>
      {/* Timeline */}
      <div className="flex gap-0.5 overflow-x-auto">
        {gantt.map((block, i) => {
          const width = Math.max(((block.end - block.start) / Math.max(maxTime, 1)) * 100, 4);
          return (
            <div
              key={i}
              className="text-center font-mono text-[10px] text-muted-foreground"
              style={{ width: `${width}%`, minWidth: "2.25rem" }}
            >
              {i === 0 && <span className="float-left">{block.start}</span>}
              <span className="float-right">{block.end}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
