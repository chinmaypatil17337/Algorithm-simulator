// CPU Scheduling Algorithm Logic

export interface Process {
  pid: string;
  arrivalTime: number;
  burstTime: number;
  priority: number;
}

export interface GanttBlock {
  pid: string;
  start: number;
  end: number;
}

export interface SchedulingResult {
  gantt: GanttBlock[];
  metrics: ProcessMetric[];
  avgWaitingTime: number;
  avgTurnaroundTime: number;
}

export interface ProcessMetric {
  pid: string;
  arrivalTime: number;
  burstTime: number;
  completionTime: number;
  turnaroundTime: number;
  waitingTime: number;
}

export function fcfs(processes: Process[]): SchedulingResult {
  const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
  const gantt: GanttBlock[] = [];
  const metrics: ProcessMetric[] = [];
  let time = 0;

  for (const p of sorted) {
    if (time < p.arrivalTime) {
      gantt.push({ pid: "idle", start: time, end: p.arrivalTime });
      time = p.arrivalTime;
    }
    gantt.push({ pid: p.pid, start: time, end: time + p.burstTime });
    const ct = time + p.burstTime;
    const tat = ct - p.arrivalTime;
    const wt = tat - p.burstTime;
    metrics.push({ pid: p.pid, arrivalTime: p.arrivalTime, burstTime: p.burstTime, completionTime: ct, turnaroundTime: tat, waitingTime: wt });
    time = ct;
  }

  return buildResult(gantt, metrics);
}

export function sjfNonPreemptive(processes: Process[]): SchedulingResult {
  const remaining = [...processes];
  const gantt: GanttBlock[] = [];
  const metrics: ProcessMetric[] = [];
  let time = 0;

  while (remaining.length > 0) {
    const available = remaining.filter((p) => p.arrivalTime <= time);
    if (available.length === 0) {
      const next = remaining.reduce((a, b) => (a.arrivalTime < b.arrivalTime ? a : b));
      gantt.push({ pid: "idle", start: time, end: next.arrivalTime });
      time = next.arrivalTime;
      continue;
    }
    const shortest = available.reduce((a, b) => (a.burstTime < b.burstTime ? a : b));
    gantt.push({ pid: shortest.pid, start: time, end: time + shortest.burstTime });
    const ct = time + shortest.burstTime;
    metrics.push({ pid: shortest.pid, arrivalTime: shortest.arrivalTime, burstTime: shortest.burstTime, completionTime: ct, turnaroundTime: ct - shortest.arrivalTime, waitingTime: ct - shortest.arrivalTime - shortest.burstTime });
    time = ct;
    remaining.splice(remaining.indexOf(shortest), 1);
  }

  return buildResult(gantt, metrics);
}

export function roundRobin(processes: Process[], quantum: number): SchedulingResult {
  const queue: { pid: string; arrivalTime: number; burstTime: number; remaining: number }[] =
    [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime).map((p) => ({ ...p, remaining: p.burstTime }));
  const gantt: GanttBlock[] = [];
  const metrics: ProcessMetric[] = [];
  let time = 0;
  const readyQueue: typeof queue = [];
  let idx = 0;

  // Add first arrivals
  while (idx < queue.length && queue[idx].arrivalTime <= time) {
    readyQueue.push(queue[idx]);
    idx++;
  }

  while (readyQueue.length > 0 || idx < queue.length) {
    if (readyQueue.length === 0) {
      const next = queue[idx];
      gantt.push({ pid: "idle", start: time, end: next.arrivalTime });
      time = next.arrivalTime;
      while (idx < queue.length && queue[idx].arrivalTime <= time) {
        readyQueue.push(queue[idx]);
        idx++;
      }
      continue;
    }

    const current = readyQueue.shift()!;
    const exec = Math.min(current.remaining, quantum);
    gantt.push({ pid: current.pid, start: time, end: time + exec });
    time += exec;
    current.remaining -= exec;

    // Add newly arrived processes
    while (idx < queue.length && queue[idx].arrivalTime <= time) {
      readyQueue.push(queue[idx]);
      idx++;
    }

    if (current.remaining > 0) {
      readyQueue.push(current);
    } else {
      metrics.push({
        pid: current.pid,
        arrivalTime: current.arrivalTime,
        burstTime: current.burstTime,
        completionTime: time,
        turnaroundTime: time - current.arrivalTime,
        waitingTime: time - current.arrivalTime - current.burstTime,
      });
    }
  }

  return buildResult(gantt, metrics);
}

export function priorityNonPreemptive(processes: Process[]): SchedulingResult {
  const remaining = [...processes];
  const gantt: GanttBlock[] = [];
  const metrics: ProcessMetric[] = [];
  let time = 0;

  while (remaining.length > 0) {
    const available = remaining.filter((p) => p.arrivalTime <= time);
    if (available.length === 0) {
      const next = remaining.reduce((a, b) => (a.arrivalTime < b.arrivalTime ? a : b));
      gantt.push({ pid: "idle", start: time, end: next.arrivalTime });
      time = next.arrivalTime;
      continue;
    }
    const highest = available.reduce((a, b) => (a.priority < b.priority ? a : b));
    gantt.push({ pid: highest.pid, start: time, end: time + highest.burstTime });
    const ct = time + highest.burstTime;
    metrics.push({ pid: highest.pid, arrivalTime: highest.arrivalTime, burstTime: highest.burstTime, completionTime: ct, turnaroundTime: ct - highest.arrivalTime, waitingTime: ct - highest.arrivalTime - highest.burstTime });
    time = ct;
    remaining.splice(remaining.indexOf(highest), 1);
  }

  return buildResult(gantt, metrics);
}

function buildResult(gantt: GanttBlock[], metrics: ProcessMetric[]): SchedulingResult {
  const avgWaitingTime = metrics.reduce((s, m) => s + m.waitingTime, 0) / metrics.length;
  const avgTurnaroundTime = metrics.reduce((s, m) => s + m.turnaroundTime, 0) / metrics.length;
  return { gantt, metrics, avgWaitingTime, avgTurnaroundTime };
}
