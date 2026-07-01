import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { ExperimentConfig } from "@/components/ExperimentLayout";

// ═══════════════════════════════════════════════
// SIMULATION COMPONENTS
// ═══════════════════════════════════════════════

// ── DAA Simulations ──

function MergeSortSim() {
  const [input, setInput] = useState("38 27 43 3 9 82 10");
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const arr = input.split(/[\s,]+/).map(Number).filter(n => !isNaN(n));
    const log: string[] = [];
    const mergeSort = (a: number[], depth: number): number[] => {
      const indent = "  ".repeat(depth);
      if (a.length <= 1) { log.push(`${indent}Base: [${a}]`); return a; }
      const mid = Math.floor(a.length / 2);
      log.push(`${indent}Split: [${a}] → [${a.slice(0, mid)}] | [${a.slice(mid)}]`);
      const left = mergeSort(a.slice(0, mid), depth + 1);
      const right = mergeSort(a.slice(mid), depth + 1);
      const merged: number[] = [];
      let i = 0, j = 0;
      while (i < left.length && j < right.length) merged.push(left[i] <= right[j] ? left[i++] : right[j++]);
      merged.push(...left.slice(i), ...right.slice(j));
      log.push(`${indent}Merge: [${left}] + [${right}] → [${merged}]`);
      return merged;
    };
    mergeSort(arr, 0);
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="flex-1"><Label>Array (space separated)</Label><Input value={input} onChange={e => setInput(e.target.value)} /></div>
        <Button onClick={run} className="mt-auto">Run</Button>
        <Button variant="outline" onClick={() => { setSteps([]); setInput("38 27 43 3 9 82 10"); }} className="mt-auto">Reset</Button>
      </div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs overflow-x-auto max-h-80 overflow-y-auto">{steps.join("\n")}</pre>}
    </div>
  );
}

function BinarySearchSim() {
  const [input, setInput] = useState("2 5 8 12 16 23 38 56 72 91");
  const [target, setTarget] = useState("23");
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const arr = input.split(/[\s,]+/).map(Number).filter(n => !isNaN(n)).sort((a, b) => a - b);
    const t = parseInt(target);
    const log: string[] = [];
    let lo = 0, hi = arr.length - 1;
    log.push(`Sorted array: [${arr.join(", ")}], Target: ${t}`);
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      log.push(`lo=${lo}, hi=${hi}, mid=${mid}, arr[mid]=${arr[mid]}`);
      if (arr[mid] === t) { log.push(`✓ Found ${t} at index ${mid}!`); break; }
      else if (arr[mid] < t) { log.push(`${arr[mid]} < ${t} → search right`); lo = mid + 1; }
      else { log.push(`${arr[mid]} > ${t} → search left`); hi = mid - 1; }
    }
    if (lo > hi) log.push(`✗ ${t} not found in array.`);
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <div className="md:col-span-2"><Label>Sorted Array</Label><Input value={input} onChange={e => setInput(e.target.value)} /></div>
        <div><Label>Target</Label><Input value={target} onChange={e => setTarget(e.target.value)} /></div>
      </div>
      <div className="flex gap-2"><Button onClick={run}>Search</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs overflow-x-auto">{steps.join("\n")}</pre>}
    </div>
  );
}

function DijkstraSim() {
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const graph: Record<string, [string, number][]> = {
      A: [["B", 4], ["C", 1]], B: [["D", 1]], C: [["B", 2], ["D", 5]], D: [["E", 3]], E: []
    };
    const dist: Record<string, number> = {};
    const prev: Record<string, string> = {};
    const visited = new Set<string>();
    const log: string[] = [];
    for (const n of Object.keys(graph)) dist[n] = Infinity;
    dist["A"] = 0;
    log.push("Initial distances: " + JSON.stringify(dist));
    while (visited.size < Object.keys(graph).length) {
      let u = ""; let minD = Infinity;
      for (const n of Object.keys(graph)) { if (!visited.has(n) && dist[n] < minD) { minD = dist[n]; u = n; } }
      if (!u) break;
      visited.add(u);
      log.push(`Visit ${u} (dist=${dist[u]})`);
      for (const [v, w] of graph[u]) {
        if (dist[u] + w < dist[v]) {
          dist[v] = dist[u] + w;
          prev[v] = u;
          log.push(`  Update ${v}: ${dist[v]} (via ${u})`);
        }
      }
    }
    log.push("Final distances: " + JSON.stringify(dist));
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Graph: A→B(4), A→C(1), C→B(2), B→D(1), C→D(5), D→E(3). Source: A</p>
      <div className="flex gap-2"><Button onClick={run}>Run Dijkstra</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs overflow-x-auto">{steps.join("\n")}</pre>}
    </div>
  );
}

function KnapsackDPSim() {
  const [steps, setSteps] = useState<string[]>([]);
  const [table, setTable] = useState<number[][]>([]);

  const run = () => {
    const weights = [2, 3, 4, 5];
    const values = [3, 4, 5, 6];
    const W = 5;
    const n = weights.length;
    const dp = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));
    const log: string[] = [];
    log.push(`Items: ${weights.map((w, i) => `(w=${w}, v=${values[i]})`).join(", ")}, Capacity: ${W}`);
    for (let i = 1; i <= n; i++) {
      for (let w = 1; w <= W; w++) {
        if (weights[i - 1] <= w) {
          dp[i][w] = Math.max(dp[i - 1][w], values[i - 1] + dp[i - 1][w - weights[i - 1]]);
        } else {
          dp[i][w] = dp[i - 1][w];
        }
      }
      log.push(`Item ${i} (w=${weights[i - 1]}, v=${values[i - 1]}): row = [${dp[i].join(", ")}]`);
    }
    log.push(`Maximum value: ${dp[n][W]}`);
    setSteps(log);
    setTable(dp);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Items: (2,3), (3,4), (4,5), (5,6). Capacity: 5</p>
      <div className="flex gap-2"><Button onClick={run}>Run</Button><Button variant="outline" onClick={() => { setSteps([]); setTable([]); }}>Reset</Button></div>
      {table.length > 0 && (
        <div className="overflow-x-auto">
          <table className="font-mono text-xs border-collapse">
            <thead><tr><th className="border p-1 bg-muted">i\w</th>{Array.from({ length: table[0].length }, (_, i) => <th key={i} className="border p-1 bg-muted">{i}</th>)}</tr></thead>
            <tbody>{table.map((row, i) => <tr key={i}><td className="border p-1 bg-muted font-bold">{i}</td>{row.map((v, j) => <td key={j} className="border p-1 text-center">{v}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs overflow-x-auto">{steps.join("\n")}</pre>}
    </div>
  );
}

function NQueensSim() {
  const [n, setN] = useState("4");
  const [board, setBoard] = useState<number[][]>([]);
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const size = parseInt(n) || 4;
    const b = Array.from({ length: size }, () => Array(size).fill(0));
    const log: string[] = [];
    const isSafe = (r: number, c: number) => {
      for (let i = 0; i < r; i++) if (b[i][c]) return false;
      for (let i = r - 1, j = c - 1; i >= 0 && j >= 0; i--, j--) if (b[i][j]) return false;
      for (let i = r - 1, j = c + 1; i >= 0 && j < size; i--, j++) if (b[i][j]) return false;
      return true;
    };
    const solve = (row: number): boolean => {
      if (row === size) return true;
      for (let c = 0; c < size; c++) {
        if (isSafe(row, c)) {
          b[row][c] = 1;
          log.push(`Place Q at (${row},${c})`);
          if (solve(row + 1)) return true;
          b[row][c] = 0;
          log.push(`Backtrack from (${row},${c})`);
        }
      }
      return false;
    };
    if (solve(0)) {
      log.push("Solution found!");
      setBoard(b.map(r => [...r]));
    } else {
      log.push("No solution exists.");
      setBoard([]);
    }
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 items-end">
        <div><Label>N</Label><Input value={n} onChange={e => setN(e.target.value)} className="w-20" /></div>
        <Button onClick={run}>Solve</Button>
        <Button variant="outline" onClick={() => { setSteps([]); setBoard([]); }}>Reset</Button>
      </div>
      {board.length > 0 && (
        <div className="inline-grid gap-0 border-2 border-foreground/20 rounded" style={{ gridTemplateColumns: `repeat(${board.length}, 2.5rem)` }}>
          {board.flat().map((v, i) => {
            const r = Math.floor(i / board.length), c = i % board.length;
            return <div key={i} className={`w-10 h-10 flex items-center justify-center text-lg font-bold ${(r + c) % 2 === 0 ? "bg-muted" : "bg-card"} ${v ? "text-primary" : ""}`}>{v ? "♛" : ""}</div>;
          })}
        </div>
      )}
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs max-h-60 overflow-y-auto">{steps.join("\n")}</pre>}
    </div>
  );
}

// ── OS Simulations ──

function FCFSSim() {
  const [input, setInput] = useState("0 3, 1 6, 2 4, 3 5");
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const processes = input.split(",").map((s, i) => {
      const [at, bt] = s.trim().split(/\s+/).map(Number);
      return { pid: `P${i + 1}`, at: at || 0, bt: bt || 1 };
    }).sort((a, b) => a.at - b.at);
    const log: string[] = [];
    let time = 0;
    let totalWT = 0, totalTAT = 0;
    log.push("PID | AT | BT | CT | TAT | WT");
    log.push("─".repeat(38));
    for (const p of processes) {
      if (time < p.at) time = p.at;
      const ct = time + p.bt;
      const tat = ct - p.at;
      const wt = tat - p.bt;
      totalWT += wt; totalTAT += tat;
      log.push(`${p.pid.padEnd(4)}| ${String(p.at).padEnd(3)}| ${String(p.bt).padEnd(3)}| ${String(ct).padEnd(3)}| ${String(tat).padEnd(4)}| ${wt}`);
      time = ct;
    }
    log.push(`\nAvg WT: ${(totalWT / processes.length).toFixed(2)}, Avg TAT: ${(totalTAT / processes.length).toFixed(2)}`);
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <div><Label>Processes (AT BT, AT BT, ...)</Label><Input value={input} onChange={e => setInput(e.target.value)} /></div>
      <div className="flex gap-2"><Button onClick={run}>Schedule</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function FIFOPageSim() {
  const [input, setInput] = useState("7 0 1 2 0 3 0 4 2 3");
  const [frames, setFrames] = useState("3");
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const pages = input.split(/[\s,]+/).map(Number);
    const f = parseInt(frames) || 3;
    const q: number[] = [];
    const log: string[] = [];
    let faults = 0;
    for (const p of pages) {
      if (q.includes(p)) {
        log.push(`Page ${p}: [${q.join(",")}] → HIT`);
      } else {
        faults++;
        if (q.length >= f) { const out = q.shift(); log.push(`Page ${p}: Replace ${out} → [${[...q, p].join(",")}] → FAULT`); }
        else log.push(`Page ${p}: [${[...q, p].join(",")}] → FAULT`);
        q.push(p);
      }
    }
    log.push(`\nTotal Page Faults: ${faults}/${pages.length}`);
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <div className="md:col-span-2"><Label>Page Reference String</Label><Input value={input} onChange={e => setInput(e.target.value)} /></div>
        <div><Label>Frames</Label><Input value={frames} onChange={e => setFrames(e.target.value)} /></div>
      </div>
      <div className="flex gap-2"><Button onClick={run}>Run</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function BankersSim() {
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const alloc = [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]];
    const max = [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]];
    const avail = [3, 3, 2];
    const n = alloc.length, m = avail.length;
    const need = alloc.map((a, i) => a.map((v, j) => max[i][j] - v));
    const log: string[] = [];
    log.push("Need Matrix:");
    need.forEach((r, i) => log.push(`  P${i}: [${r.join(", ")}]`));
    log.push(`Available: [${avail.join(", ")}]`);
    const finish = new Array(n).fill(false);
    const seq: number[] = [];
    const work = [...avail];
    let found = true;
    while (found && seq.length < n) {
      found = false;
      for (let i = 0; i < n; i++) {
        if (!finish[i] && need[i].every((v, j) => v <= work[j])) {
          log.push(`P${i} can run (need [${need[i]}] ≤ work [${work}])`);
          for (let j = 0; j < m; j++) work[j] += alloc[i][j];
          finish[i] = true;
          seq.push(i);
          log.push(`  Release → work = [${work.join(", ")}]`);
          found = true;
        }
      }
    }
    if (seq.length === n) log.push(`\n✓ Safe sequence: ${seq.map(i => `P${i}`).join(" → ")}`);
    else log.push("\n✗ System is NOT in a safe state!");
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">5 processes, 3 resource types. Available: [3,3,2]</p>
      <div className="flex gap-2"><Button onClick={run}>Run Banker's</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function DiskScanSim() {
  const [input, setInput] = useState("98 183 37 122 14 124 65 67");
  const [head, setHead] = useState("53");
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const requests = input.split(/[\s,]+/).map(Number);
    const h = parseInt(head) || 53;
    const sorted = [...requests].filter(r => r >= h).sort((a, b) => a - b);
    const left = [...requests].filter(r => r < h).sort((a, b) => b - a);
    const sequence = [h, ...sorted, ...left];
    const log: string[] = [];
    let totalSeek = 0;
    log.push(`Head starts at: ${h}, Direction: Right`);
    for (let i = 1; i < sequence.length; i++) {
      const seek = Math.abs(sequence[i] - sequence[i - 1]);
      totalSeek += seek;
      log.push(`Move ${sequence[i - 1]} → ${sequence[i]} (seek: ${seek})`);
    }
    log.push(`\nTotal Seek Time: ${totalSeek}`);
    log.push(`Sequence: ${sequence.join(" → ")}`);
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <div className="md:col-span-2"><Label>Requests</Label><Input value={input} onChange={e => setInput(e.target.value)} /></div>
        <div><Label>Head Position</Label><Input value={head} onChange={e => setHead(e.target.value)} /></div>
      </div>
      <div className="flex gap-2"><Button onClick={run}>Run SCAN</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function FirstFitSim() {
  const [blocks, setBlocks] = useState("100 500 200 300 600");
  const [procs, setProcs] = useState("212 417 112 426");
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const b = blocks.split(/[\s,]+/).map(Number);
    const p = procs.split(/[\s,]+/).map(Number);
    const alloc = new Array(p.length).fill(-1);
    const bCopy = [...b];
    const log: string[] = [];
    log.push("Block sizes: " + b.join(", "));
    log.push("Process sizes: " + p.join(", "));
    log.push("");
    for (let i = 0; i < p.length; i++) {
      for (let j = 0; j < bCopy.length; j++) {
        if (bCopy[j] >= p[i]) {
          alloc[i] = j;
          log.push(`Process ${i + 1} (${p[i]}) → Block ${j + 1} (${bCopy[j]}) ✓ Remaining: ${bCopy[j] - p[i]}`);
          bCopy[j] -= p[i];
          break;
        }
      }
      if (alloc[i] === -1) log.push(`Process ${i + 1} (${p[i]}) → Not allocated ✗`);
    }
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <div><Label>Block Sizes</Label><Input value={blocks} onChange={e => setBlocks(e.target.value)} /></div>
        <div><Label>Process Sizes</Label><Input value={procs} onChange={e => setProcs(e.target.value)} /></div>
      </div>
      <div className="flex gap-2"><Button onClick={run}>Allocate</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

// ── CN Simulations ──
import { crcCompute, crcVerify, hammingEncode, hammingDetect, stopAndWaitSim, goBackN, subnetCalc } from "@/lib/cn-algorithms";

function CRCSim() {
  const [data, setData] = useState("1101011011");
  const [gen, setGen] = useState("10011");
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const r = crcCompute(data, gen);
    const v = crcVerify(r.transmitted, gen);
    setSteps([...r.steps, "", "── Verification ──", ...v.steps]);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <div><Label>Data Bits</Label><Input value={data} onChange={e => setData(e.target.value)} /></div>
        <div><Label>Generator Polynomial</Label><Input value={gen} onChange={e => setGen(e.target.value)} /></div>
      </div>
      <div className="flex gap-2"><Button onClick={run}>Compute CRC</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function HammingSim() {
  const [data, setData] = useState("1011001");
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const enc = hammingEncode(data);
    const det = hammingDetect(enc.encoded);
    setSteps([...enc.steps, "", "── Detection (no error) ──", ...det.steps]);
  };

  return (
    <div className="space-y-4">
      <div><Label>Data Bits</Label><Input value={data} onChange={e => setData(e.target.value)} /></div>
      <div className="flex gap-2"><Button onClick={run}>Encode & Verify</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function StopAndWaitSim() {
  const [total, setTotal] = useState("5");
  const [loss, setLoss] = useState("2");
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const r = stopAndWaitSim(parseInt(total) || 5, (loss.split(",").map(Number)));
    setSteps(r.steps);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <div><Label>Total Frames</Label><Input value={total} onChange={e => setTotal(e.target.value)} /></div>
        <div><Label>Lost Frame Indices (comma-sep)</Label><Input value={loss} onChange={e => setLoss(e.target.value)} /></div>
      </div>
      <div className="flex gap-2"><Button onClick={run}>Simulate</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function GoBackNSim() {
  const [total, setTotal] = useState("7");
  const [ws, setWs] = useState("4");
  const [loss, setLoss] = useState("3");
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const r = goBackN(parseInt(total) || 7, parseInt(ws) || 4, parseInt(loss));
    setSteps(r.steps);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <div><Label>Total Frames</Label><Input value={total} onChange={e => setTotal(e.target.value)} /></div>
        <div><Label>Window Size</Label><Input value={ws} onChange={e => setWs(e.target.value)} /></div>
        <div><Label>Lost Frame Index</Label><Input value={loss} onChange={e => setLoss(e.target.value)} /></div>
      </div>
      <div className="flex gap-2"><Button onClick={run}>Simulate</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function SubnetSim() {
  const [ip, setIp] = useState("192.168.1.100");
  const [cidr, setCidr] = useState("24");
  const [result, setResult] = useState<ReturnType<typeof subnetCalc> | null>(null);

  const run = () => setResult(subnetCalc(ip, parseInt(cidr) || 24));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <div><Label>IP Address</Label><Input value={ip} onChange={e => setIp(e.target.value)} /></div>
        <div><Label>CIDR (prefix)</Label><Input value={cidr} onChange={e => setCidr(e.target.value)} /></div>
      </div>
      <div className="flex gap-2"><Button onClick={run}>Calculate</Button><Button variant="outline" onClick={() => setResult(null)}>Reset</Button></div>
      {result && (
        <div className="grid grid-cols-2 gap-2">
          {[
            ["Subnet Mask", result.mask], ["Network Address", result.networkAddr],
            ["Broadcast Address", result.broadcastAddr], ["First Host", result.firstHost],
            ["Last Host", result.lastHost], ["Total Hosts", String(result.totalHosts)],
          ].map(([k, v]) => (
            <div key={k} className="p-3 rounded-lg bg-muted/50">
              <span className="text-xs text-muted-foreground">{k}</span>
              <p className="font-mono font-bold text-primary">{v}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── CSS Simulations ──

function CaesarSim() {
  const [text, setText] = useState("HELLO WORLD");
  const [shift, setShift] = useState("3");
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const s = parseInt(shift) || 3;
    const log: string[] = [];
    let result = "";
    for (const ch of text) {
      if (/[A-Z]/i.test(ch)) {
        const base = ch === ch.toUpperCase() ? 65 : 97;
        const enc = String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
        log.push(`'${ch}' (${ch.charCodeAt(0)}) → shift +${s} → '${enc}' (${enc.charCodeAt(0)})`);
        result += enc;
      } else { result += ch; }
    }
    log.push(`\nEncrypted: ${result}`);
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <div className="md:col-span-2"><Label>Plaintext</Label><Input value={text} onChange={e => setText(e.target.value)} /></div>
        <div><Label>Shift</Label><Input value={shift} onChange={e => setShift(e.target.value)} /></div>
      </div>
      <div className="flex gap-2"><Button onClick={run}>Encrypt</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function RSASim() {
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const p = 61, q = 53;
    const n = p * q;
    const phi = (p - 1) * (q - 1);
    const e = 17;
    const log: string[] = [];
    log.push(`p = ${p}, q = ${q}`);
    log.push(`n = p × q = ${n}`);
    log.push(`φ(n) = (p-1)(q-1) = ${phi}`);
    log.push(`e = ${e} (coprime with φ(n))`);
    // Extended Euclidean for d
    let d = 1;
    while ((d * e) % phi !== 1) d++;
    log.push(`d = ${d} (e × d mod φ(n) = 1)`);
    log.push(`\nPublic Key: (e=${e}, n=${n})`);
    log.push(`Private Key: (d=${d}, n=${n})`);
    const msg = 42;
    const encrypted = Number(BigInt(msg) ** BigInt(e) % BigInt(n));
    log.push(`\nMessage M = ${msg}`);
    log.push(`Encrypt: C = M^e mod n = ${msg}^${e} mod ${n} = ${encrypted}`);
    const decrypted = Number(BigInt(encrypted) ** BigInt(d) % BigInt(n));
    log.push(`Decrypt: M = C^d mod n = ${encrypted}^${d} mod ${n} = ${decrypted}`);
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Using p=61, q=53, e=17, Message=42</p>
      <div className="flex gap-2"><Button onClick={run}>Run RSA</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function DHSim() {
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const p = 23, g = 5, a = 6, b = 15;
    const log: string[] = [];
    log.push(`Public values: p = ${p}, g = ${g}`);
    log.push(`Alice's private key: a = ${a}`);
    log.push(`Bob's private key: b = ${b}`);
    const A = Number(BigInt(g) ** BigInt(a) % BigInt(p));
    const B = Number(BigInt(g) ** BigInt(b) % BigInt(p));
    log.push(`\nAlice computes: A = g^a mod p = ${g}^${a} mod ${p} = ${A}`);
    log.push(`Bob computes: B = g^b mod p = ${g}^${b} mod ${p} = ${B}`);
    const sA = Number(BigInt(B) ** BigInt(a) % BigInt(p));
    const sB = Number(BigInt(A) ** BigInt(b) % BigInt(p));
    log.push(`\nAlice's shared secret: B^a mod p = ${B}^${a} mod ${p} = ${sA}`);
    log.push(`Bob's shared secret: A^b mod p = ${A}^${b} mod ${p} = ${sB}`);
    log.push(`\n${sA === sB ? "✓ Shared secrets match!" : "✗ Mismatch!"} Secret = ${sA}`);
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">p=23, g=5, Alice's private=6, Bob's private=15</p>
      <div className="flex gap-2"><Button onClick={run}>Run DH</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function SHA1Sim() {
  const [text, setText] = useState("hello");
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const log: string[] = [];
    // Simple hash simulation (not real SHA-1, educational)
    log.push(`Input: "${text}"`);
    const bytes = Array.from(text).map(c => c.charCodeAt(0));
    log.push(`ASCII: [${bytes.join(", ")}]`);
    log.push(`Binary: ${bytes.map(b => b.toString(2).padStart(8, "0")).join(" ")}`);
    log.push(`Message length: ${text.length * 8} bits`);
    log.push(`\nStep 1: Pad message to 512-bit block`);
    log.push(`Step 2: Initialize hash values (h0-h4)`);
    log.push(`  h0 = 0x67452301`);
    log.push(`  h1 = 0xEFCDAB89`);
    log.push(`  h2 = 0x98BADCFE`);
    log.push(`  h3 = 0x10325476`);
    log.push(`  h4 = 0xC3D2E1F0`);
    log.push(`Step 3: Process 80 rounds per block`);
    log.push(`Step 4: Each round applies: temp = (a<<<5) + f(b,c,d) + e + K + W[i]`);
    // Simple hash for demo
    let hash = 0;
    for (let i = 0; i < text.length; i++) hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
    const hexHash = Math.abs(hash).toString(16).padStart(8, "0");
    log.push(`\nSimplified hash output: 0x${hexHash}`);
    log.push(`(Note: Real SHA-1 produces 160-bit / 40-hex-char digest)`);
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <div><Label>Input Text</Label><Input value={text} onChange={e => setText(e.target.value)} /></div>
      <div className="flex gap-2"><Button onClick={run}>Compute Hash</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function DigitalSigSim() {
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const log: string[] = [];
    log.push("=== Digital Signature Process ===\n");
    log.push("1. KEY GENERATION (RSA)");
    log.push("   p=11, q=3 → n=33, φ(n)=20");
    log.push("   Public key: (e=7, n=33)");
    log.push("   Private key: (d=3, n=33)");
    log.push("\n2. SIGNING");
    log.push("   Message M = 'Hello'");
    log.push("   Hash H(M) = 14 (simplified)");
    log.push("   Signature S = H(M)^d mod n = 14^3 mod 33 = 5");
    log.push("\n3. VERIFICATION");
    log.push("   Received: Message M' = 'Hello', Signature S = 5");
    log.push("   Compute: H(M') = 14");
    log.push("   Verify: S^e mod n = 5^7 mod 33 = 14");
    log.push("   14 == 14 → ✓ Signature is VALID!");
    log.push("\n4. TAMPERED MESSAGE TEST");
    log.push("   Tampered: M' = 'Hallo' → H(M') = 19");
    log.push("   S^e mod n = 5^7 mod 33 = 14");
    log.push("   14 ≠ 19 → ✗ Signature is INVALID!");
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Demonstrates RSA-based digital signature: sign + verify</p>
      <div className="flex gap-2"><Button onClick={run}>Run Demo</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

// ── AI Simulations ──

function BFSSim() {
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const graph: Record<string, string[]> = { A: ["B", "C"], B: ["D", "E"], C: ["F"], D: [], E: ["F"], F: [] };
    const log: string[] = [];
    const visited = new Set<string>();
    const queue = ["A"];
    visited.add("A");
    log.push(`Start BFS from A`);
    log.push(`Graph: ${JSON.stringify(graph)}\n`);
    while (queue.length) {
      const node = queue.shift()!;
      log.push(`Visit: ${node} | Queue: [${queue.join(",")}]`);
      for (const n of graph[node]) {
        if (!visited.has(n)) {
          visited.add(n);
          queue.push(n);
          log.push(`  Enqueue ${n}`);
        }
      }
    }
    log.push(`\nBFS Order: ${Array.from(visited).join(" → ")}`);
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Graph: A→[B,C], B→[D,E], C→[F], E→[F]</p>
      <div className="flex gap-2"><Button onClick={run}>Run BFS</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function DFSSim() {
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const graph: Record<string, string[]> = { A: ["B", "C"], B: ["D", "E"], C: ["F"], D: [], E: ["F"], F: [] };
    const log: string[] = [];
    const visited = new Set<string>();
    log.push(`Start DFS from A`);
    const dfs = (node: string, depth: number) => {
      visited.add(node);
      log.push(`${"  ".repeat(depth)}Visit: ${node}`);
      for (const n of graph[node]) {
        if (!visited.has(n)) dfs(n, depth + 1);
      }
    };
    dfs("A", 0);
    log.push(`\nDFS Order: ${Array.from(visited).join(" → ")}`);
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Graph: A→[B,C], B→[D,E], C→[F], E→[F]</p>
      <div className="flex gap-2"><Button onClick={run}>Run DFS</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function AStarSim() {
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const log: string[] = [];
    // Simple grid-based A*
    type Node = { x: number; y: number; g: number; h: number; f: number; parent?: Node };
    const goal = { x: 4, y: 4 };
    const heuristic = (x: number, y: number) => Math.abs(x - goal.x) + Math.abs(y - goal.y);
    const open: Node[] = [{ x: 0, y: 0, g: 0, h: heuristic(0, 0), f: heuristic(0, 0) }];
    const closed = new Set<string>();
    log.push(`Start: (0,0), Goal: (${goal.x},${goal.y})`);
    log.push(`Heuristic: Manhattan distance\n`);
    let found = false;
    while (open.length && !found) {
      open.sort((a, b) => a.f - b.f);
      const curr = open.shift()!;
      const key = `${curr.x},${curr.y}`;
      if (closed.has(key)) continue;
      closed.add(key);
      log.push(`Expand (${curr.x},${curr.y}): g=${curr.g}, h=${curr.h}, f=${curr.f}`);
      if (curr.x === goal.x && curr.y === goal.y) { log.push(`\n✓ Goal reached! Path cost: ${curr.g}`); found = true; break; }
      for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        const nx = curr.x + dx, ny = curr.y + dy;
        if (nx >= 0 && nx <= 4 && ny >= 0 && ny <= 4 && !closed.has(`${nx},${ny}`)) {
          const g = curr.g + 1;
          const h = heuristic(nx, ny);
          open.push({ x: nx, y: ny, g, h, f: g + h, parent: curr });
        }
      }
      if (closed.size > 20) { log.push("(truncated for display)"); break; }
    }
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">5×5 grid, Start: (0,0), Goal: (4,4), Manhattan heuristic</p>
      <div className="flex gap-2"><Button onClick={run}>Run A*</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function MinimaxSim() {
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const log: string[] = [];
    const tree = [[[3, 5], [6, 9]], [[1, 2], [0, -1]]];
    log.push("Game tree (leaf values):");
    log.push("         Root (MAX)");
    log.push("        /         \\");
    log.push("    A (MIN)     B (MIN)");
    log.push("   /    \\      /    \\");
    log.push("  [3,5] [6,9] [1,2] [0,-1]\n");
    // Level 2 (MIN nodes)
    const mins = tree.map((group, gi) =>
      group.map((pair, pi) => {
        const v = Math.min(...pair);
        log.push(`MIN node ${gi * 2 + pi}: min(${pair.join(",")}) = ${v}`);
        return v;
      })
    );
    log.push("");
    // Level 1 (MAX nodes)
    const maxes = mins.map((pair, i) => {
      const v = Math.max(...pair);
      log.push(`MAX node ${String.fromCharCode(65 + i)}: max(${pair.join(",")}) = ${v}`);
      return v;
    });
    log.push("");
    // Root (MAX)
    const root = Math.max(...maxes);
    log.push(`Root (MAX): max(${maxes.join(",")}) = ${root}`);
    log.push(`\nOptimal value: ${root}`);
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">4-level game tree with alpha-beta style evaluation</p>
      <div className="flex gap-2"><Button onClick={run}>Run Minimax</Button><Button variant="outline" onClick={() => setSteps([])}>Reset</Button></div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

function KNNSim() {
  const [k, setK] = useState("3");
  const [steps, setSteps] = useState<string[]>([]);

  const run = () => {
    const data = [
      { x: 1, y: 1, label: "A" }, { x: 2, y: 1, label: "A" }, { x: 1, y: 2, label: "A" },
      { x: 5, y: 5, label: "B" }, { x: 6, y: 5, label: "B" }, { x: 5, y: 6, label: "B" },
    ];
    const test = { x: 3, y: 3 };
    const kVal = parseInt(k) || 3;
    const log: string[] = [];
    log.push(`Training data: ${data.map(d => `(${d.x},${d.y})=${d.label}`).join(", ")}`);
    log.push(`Test point: (${test.x}, ${test.y}), K = ${kVal}\n`);
    const distances = data.map(d => ({
      ...d,
      dist: Math.sqrt((d.x - test.x) ** 2 + (d.y - test.y) ** 2),
    })).sort((a, b) => a.dist - b.dist);
    distances.forEach((d, i) => log.push(`${i + 1}. (${d.x},${d.y})=${d.label}, dist=${d.dist.toFixed(2)}`));
    const neighbors = distances.slice(0, kVal);
    log.push(`\nK=${kVal} nearest: ${neighbors.map(n => n.label).join(", ")}`);
    const counts: Record<string, number> = {};
    for (const n of neighbors) counts[n.label] = (counts[n.label] || 0) + 1;
    const predicted = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    log.push(`Vote: ${JSON.stringify(counts)}`);
    log.push(`Predicted class: ${predicted}`);
    setSteps(log);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 items-end">
        <div><Label>K</Label><Input value={k} onChange={e => setK(e.target.value)} className="w-20" /></div>
        <Button onClick={run}>Classify</Button>
        <Button variant="outline" onClick={() => setSteps([])}>Reset</Button>
      </div>
      {steps.length > 0 && <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs">{steps.join("\n")}</pre>}
    </div>
  );
}

// ═══════════════════════════════════════════════
// EXPERIMENT DEFINITIONS
// ═══════════════════════════════════════════════

export interface SubjectLab {
  id: string;
  name: string;
  icon: string;
  experiments: ExperimentConfig[];
}

export const subjects: SubjectLab[] = [
  {
    id: "daa",
    name: "Design & Analysis of Algorithms",
    icon: "📊",
    experiments: [
      {
        id: "daa-1", title: "Exp 1: Merge Sort", aim: "To understand and implement the Merge Sort algorithm using divide-and-conquer strategy.",
        theory: "Merge Sort is a divide-and-conquer algorithm that divides the array into two halves, recursively sorts them, and merges the sorted halves. It guarantees O(n log n) time complexity in all cases.\n\nThe algorithm works in three steps:\n1. Divide: Split the array into two halves\n2. Conquer: Recursively sort each half\n3. Combine: Merge the two sorted halves into one sorted array\n\nMerge Sort is stable (preserves relative order of equal elements) and is preferred when stability is needed.",
        algorithm: ["If array has 0 or 1 element, return (base case)", "Find the middle index: mid = length / 2", "Recursively sort left half: mergeSort(arr[0..mid])", "Recursively sort right half: mergeSort(arr[mid+1..n])", "Merge the two sorted halves using two-pointer technique", "Compare elements from both halves and place smaller first", "Copy remaining elements from whichever half is not exhausted"],
        pseudocode: `function mergeSort(arr):
  if length(arr) <= 1: return arr
  mid = length(arr) / 2
  left = mergeSort(arr[0..mid])
  right = mergeSort(arr[mid+1..n])
  return merge(left, right)

function merge(L, R):
  result = []
  i = 0, j = 0
  while i < |L| and j < |R|:
    if L[i] <= R[j]: append L[i++]
    else: append R[j++]
  append remaining L[i..] and R[j..]
  return result`,
        expectedOutput: `Input:  [38, 27, 43, 3, 9, 82, 10]
Split:  [38, 27, 43] | [3, 9, 82, 10]
...recursive splits...
Merge:  [27, 38] + [3, 43] → [3, 27, 38, 43]
Output: [3, 9, 10, 27, 38, 43, 82]`,
        applications: ["External sorting of large files", "Used in Java's Arrays.sort() for objects", "Counting inversions in an array", "Sorting linked lists efficiently"],
        vivaQuestions: [
          { q: "What is the time complexity of Merge Sort?", a: "O(n log n) in all cases — best, average, and worst." },
          { q: "Is Merge Sort stable?", a: "Yes, it preserves the relative order of equal elements during merging." },
          { q: "What is the space complexity?", a: "O(n) due to the auxiliary array used during merging." },
          { q: "When is Merge Sort preferred over Quick Sort?", a: "When stability is required or when sorting linked lists (no random access needed)." },
        ],
        conclusion: "Merge Sort provides a guaranteed O(n log n) time complexity with stable sorting, making it ideal for large datasets and linked lists where consistent performance is needed.",
        timeComplexity: "O(n log n)", spaceComplexity: "O(n)", SimulationComponent: MergeSortSim,
      },
      {
        id: "daa-2", title: "Exp 2: Binary Search", aim: "To implement Binary Search and understand logarithmic time search on sorted arrays.",
        theory: "Binary Search is an efficient search algorithm that works on sorted arrays. It repeatedly divides the search interval in half. If the target value is less than the middle element, search the left half; otherwise search the right half.\n\nPrecondition: The array must be sorted in ascending order.\n\nBinary Search eliminates half the remaining elements at each step, achieving O(log n) time complexity.",
        algorithm: ["Start with lo = 0, hi = n-1", "Calculate mid = (lo + hi) / 2", "If arr[mid] == target, return mid", "If arr[mid] < target, set lo = mid + 1", "If arr[mid] > target, set hi = mid - 1", "Repeat until lo > hi (element not found)"],
        pseudocode: `function binarySearch(arr, target):
  lo = 0, hi = n - 1
  while lo <= hi:
    mid = (lo + hi) / 2
    if arr[mid] == target: return mid
    else if arr[mid] < target: lo = mid + 1
    else: hi = mid - 1
  return -1  // not found`,
        expectedOutput: `Array: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
Target: 23
Step 1: lo=0, hi=9, mid=4, arr[4]=16 < 23 → search right
Step 2: lo=5, hi=9, mid=7, arr[7]=56 > 23 → search left
Step 3: lo=5, hi=6, mid=5, arr[5]=23 = 23 → Found at index 5!`,
        applications: ["Database index lookups", "Finding elements in sorted collections", "Lower/upper bound queries", "Used in competitive programming extensively"],
        vivaQuestions: [
          { q: "What is the prerequisite for Binary Search?", a: "The array must be sorted." },
          { q: "What is the time complexity?", a: "O(log n) — halves the search space each iteration." },
          { q: "Can Binary Search work on linked lists?", a: "Not efficiently — linked lists don't support O(1) random access." },
        ],
        conclusion: "Binary Search is an optimal O(log n) search algorithm for sorted arrays, fundamental to computer science and widely used in real-world applications.",
        timeComplexity: "O(log n)", spaceComplexity: "O(1)", SimulationComponent: BinarySearchSim,
      },
      {
        id: "daa-3", title: "Exp 3: Dijkstra's Shortest Path", aim: "To find the shortest path from a source vertex to all other vertices in a weighted graph using Dijkstra's algorithm.",
        theory: "Dijkstra's algorithm is a greedy algorithm that finds the shortest path from a single source to all vertices in a graph with non-negative edge weights. It maintains a set of visited vertices and a distance array, always selecting the unvisited vertex with minimum distance.\n\nThe algorithm uses a priority queue (min-heap) for efficient extraction of the minimum distance vertex.",
        algorithm: ["Initialize dist[source] = 0, dist[all others] = ∞", "Create a min-priority queue with all vertices", "While queue is not empty:", "  Extract vertex u with minimum distance", "  For each neighbor v of u:", "    If dist[u] + weight(u,v) < dist[v]:", "      Update dist[v] = dist[u] + weight(u,v)"],
        pseudocode: `function dijkstra(graph, source):
  dist = {v: ∞ for all v}
  dist[source] = 0
  visited = {}
  while unvisited vertices exist:
    u = vertex with min dist not in visited
    visited.add(u)
    for each neighbor v of u:
      if dist[u] + w(u,v) < dist[v]:
        dist[v] = dist[u] + w(u,v)
  return dist`,
        expectedOutput: `Source: A
Distances: A=0, B=3, C=1, D=4, E=7`,
        applications: ["GPS navigation systems", "Network routing protocols (OSPF)", "Social network shortest connection", "Airline route optimization"],
        vivaQuestions: [
          { q: "Can Dijkstra handle negative weights?", a: "No. For negative weights, use Bellman-Ford algorithm." },
          { q: "Time complexity with min-heap?", a: "O((V + E) log V) using a binary min-heap." },
          { q: "Is Dijkstra greedy or dynamic programming?", a: "Greedy — it always picks the vertex with the current shortest distance." },
        ],
        conclusion: "Dijkstra's algorithm efficiently finds shortest paths in non-negative weighted graphs and is the foundation of modern routing and navigation systems.",
        timeComplexity: "O((V+E) log V)", spaceComplexity: "O(V)", SimulationComponent: DijkstraSim,
      },
      {
        id: "daa-4", title: "Exp 4: 0/1 Knapsack (DP)", aim: "To solve the 0/1 Knapsack problem using Dynamic Programming and understand optimal substructure.",
        theory: "The 0/1 Knapsack problem asks: given n items with weights and values, and a knapsack of capacity W, find the maximum value that can be carried. Each item is either taken completely (1) or not taken (0).\n\nDP approach builds a table dp[i][w] where dp[i][w] = max value using first i items with capacity w.\n\nRecurrence: dp[i][w] = max(dp[i-1][w], val[i] + dp[i-1][w-wt[i]]) if wt[i] ≤ w, else dp[i][w] = dp[i-1][w].",
        algorithm: ["Create a 2D table dp[n+1][W+1] initialized to 0", "For each item i from 1 to n:", "  For each capacity w from 1 to W:", "    If weight[i] ≤ w: dp[i][w] = max(dp[i-1][w], value[i] + dp[i-1][w-weight[i]])", "    Else: dp[i][w] = dp[i-1][w]", "dp[n][W] contains the maximum value"],
        pseudocode: `function knapsack01(weights, values, W):
  n = length(weights)
  dp[0..n][0..W] = 0
  for i = 1 to n:
    for w = 1 to W:
      if weights[i-1] <= w:
        dp[i][w] = max(dp[i-1][w],
                       values[i-1] + dp[i-1][w - weights[i-1]])
      else:
        dp[i][w] = dp[i-1][w]
  return dp[n][W]`,
        expectedOutput: `Items: (w=2,v=3), (w=3,v=4), (w=4,v=5), (w=5,v=6)
Capacity: 5
DP Table last row: [0, 0, 3, 4, 5, 7]
Maximum value: 7`,
        applications: ["Resource allocation problems", "Budget management", "Cargo loading optimization", "Investment portfolio selection"],
        vivaQuestions: [
          { q: "Difference between 0/1 and Fractional Knapsack?", a: "0/1: items cannot be divided (use DP). Fractional: items can be divided (use Greedy)." },
          { q: "Time complexity of 0/1 Knapsack DP?", a: "O(n × W) where n = items and W = capacity — pseudo-polynomial." },
          { q: "What is optimal substructure?", a: "An optimal solution can be constructed from optimal solutions of its subproblems." },
        ],
        conclusion: "The 0/1 Knapsack DP solution demonstrates how overlapping subproblems can be solved efficiently by memoization, achieving optimal results in pseudo-polynomial time.",
        timeComplexity: "O(n × W)", spaceComplexity: "O(n × W)", SimulationComponent: KnapsackDPSim,
      },
      {
        id: "daa-5", title: "Exp 5: N-Queens (Backtracking)", aim: "To solve the N-Queens problem using backtracking and understand constraint satisfaction.",
        theory: "The N-Queens problem asks to place N queens on an N×N chessboard such that no two queens attack each other (no two queens share the same row, column, or diagonal).\n\nBacktracking tries placing queens one row at a time. If a placement is safe, it proceeds to the next row. If no safe column exists, it backtracks to the previous row and tries the next column.\n\nThis is a classic example of constraint satisfaction problems (CSP).",
        algorithm: ["Start from row 0", "For each column in the current row:", "  Check if placing a queen is safe (no conflicts)", "  If safe, place the queen and recurse to next row", "  If recursion returns false, remove the queen (backtrack)", "If all N queens placed, solution found", "If no column works, return false (trigger backtracking)"],
        pseudocode: `function solveNQueens(board, row, N):
  if row == N: return true  // all queens placed
  for col = 0 to N-1:
    if isSafe(board, row, col):
      board[row][col] = 1
      if solveNQueens(board, row+1, N):
        return true
      board[row][col] = 0  // backtrack
  return false`,
        expectedOutput: `N=4 Solution:
. Q . .
. . . Q
Q . . .
. . Q .`,
        applications: ["VLSI testing", "Constraint satisfaction in AI", "Resource allocation without conflicts", "Parallel memory storage schemes"],
        vivaQuestions: [
          { q: "How many solutions exist for 8-Queens?", a: "92 distinct solutions (12 fundamental solutions)." },
          { q: "What is the time complexity?", a: "O(N!) in the worst case — exponential." },
          { q: "What is backtracking?", a: "A systematic way to try all possibilities by building solutions incrementally and abandoning ('pruning') paths that cannot lead to valid solutions." },
        ],
        conclusion: "The N-Queens problem illustrates backtracking as a powerful technique for exploring solution spaces, pruning invalid branches early to reduce computation.",
        timeComplexity: "O(N!)", spaceComplexity: "O(N²)", SimulationComponent: NQueensSim,
      },
    ],
  },
  {
    id: "os",
    name: "Operating Systems",
    icon: "🖥️",
    experiments: [
      {
        id: "os-1", title: "Exp 1: FCFS CPU Scheduling", aim: "To simulate First Come First Serve CPU scheduling and compute waiting/turnaround times.",
        theory: "FCFS is the simplest CPU scheduling algorithm. Processes are executed in the order they arrive in the ready queue. It is non-preemptive — once a process starts, it runs to completion.\n\nMetrics:\n• Completion Time (CT) = time when process finishes\n• Turnaround Time (TAT) = CT - Arrival Time\n• Waiting Time (WT) = TAT - Burst Time",
        algorithm: ["Sort processes by arrival time", "Initialize current_time = 0", "For each process in order:", "  If current_time < arrival_time, set current_time = arrival_time", "  completion_time = current_time + burst_time", "  turnaround_time = completion_time - arrival_time", "  waiting_time = turnaround_time - burst_time", "  current_time = completion_time", "Calculate average WT and TAT"],
        pseudocode: `function FCFS(processes):
  sort processes by arrival_time
  time = 0
  for each process p:
    if time < p.arrival: time = p.arrival
    p.completion = time + p.burst
    p.turnaround = p.completion - p.arrival
    p.waiting = p.turnaround - p.burst
    time = p.completion
  return avg(waiting), avg(turnaround)`,
        expectedOutput: `Processes: P1(0,3), P2(1,6), P3(2,4), P4(3,5)
P1: CT=3, TAT=3, WT=0
P2: CT=9, TAT=8, WT=2
P3: CT=13, TAT=11, WT=7
P4: CT=18, TAT=15, WT=10
Avg WT: 4.75, Avg TAT: 9.25`,
        applications: ["Print queue management", "Batch processing systems", "Simple embedded systems", "First-come ticket booking systems"],
        vivaQuestions: [
          { q: "Is FCFS preemptive or non-preemptive?", a: "Non-preemptive — process runs until completion." },
          { q: "What is the convoy effect?", a: "When short processes wait behind a long process, leading to poor average waiting time." },
          { q: "When is FCFS appropriate?", a: "When processes have similar burst times or the system is simple and fairness is desired." },
        ],
        conclusion: "FCFS is simple and fair but suffers from the convoy effect. It serves as a baseline for comparing more efficient scheduling algorithms.",
        timeComplexity: "O(n)", spaceComplexity: "O(1)", SimulationComponent: FCFSSim,
      },
      {
        id: "os-2", title: "Exp 2: FIFO Page Replacement", aim: "To simulate FIFO page replacement and calculate page fault rate.",
        theory: "FIFO (First In First Out) page replacement replaces the oldest page in memory when a page fault occurs. It uses a queue data structure — the first page loaded is the first to be replaced.\n\nPage Fault: Occurs when a referenced page is not in memory frames.\nPage Hit: Page is already present in memory.",
        algorithm: ["Initialize empty frame queue of size f", "For each page in reference string:", "  If page is in frames → HIT (no action)", "  Else → PAGE FAULT:", "    If frames full, remove oldest page (front of queue)", "    Add new page to rear of queue", "Count total page faults"],
        pseudocode: `function FIFO(pages, numFrames):
  queue = []
  faults = 0
  for each page p:
    if p in queue: continue  // hit
    faults++
    if |queue| >= numFrames:
      queue.dequeue()  // remove oldest
    queue.enqueue(p)
  return faults`,
        expectedOutput: `Reference: 7 0 1 2 0 3 0 4 2 3
Frames: 3
Page 7: FAULT [7]
Page 0: FAULT [7,0]
Page 1: FAULT [7,0,1]
Page 2: FAULT [0,1,2] (replaced 7)
Page 0: HIT
Page 3: FAULT [1,2,3] (replaced 0)
Total Faults: 6/10`,
        applications: ["Virtual memory management in OS", "Cache eviction policies", "Buffer management in databases", "Web browser cache management"],
        vivaQuestions: [
          { q: "What is Belady's Anomaly?", a: "In FIFO, increasing frames can sometimes increase page faults — this counterintuitive behavior is Belady's anomaly." },
          { q: "Is FIFO optimal?", a: "No. Optimal (OPT) algorithm replaces the page that won't be used for the longest time." },
          { q: "How does LRU differ from FIFO?", a: "LRU replaces the least recently used page, not the oldest. LRU considers actual usage patterns." },
        ],
        conclusion: "FIFO is the simplest page replacement algorithm but may suffer from Belady's anomaly. LRU and Optimal provide better hit rates at the cost of more complex implementations.",
        timeComplexity: "O(n × f)", spaceComplexity: "O(f)", SimulationComponent: FIFOPageSim,
      },
      {
        id: "os-3", title: "Exp 3: Banker's Algorithm", aim: "To implement Banker's algorithm for deadlock avoidance and determine safe/unsafe states.",
        theory: "Banker's Algorithm determines whether a system is in a safe state. A safe state means there exists at least one sequence in which all processes can finish without deadlock.\n\nData structures used:\n• Available[m]: available instances of each resource\n• Allocation[n][m]: currently allocated resources\n• Max[n][m]: maximum demand of each process\n• Need[n][m] = Max - Allocation: remaining need",
        algorithm: ["Compute Need matrix: Need[i][j] = Max[i][j] - Allocation[i][j]", "Initialize Work = Available, Finish[i] = false for all i", "Find process i where Finish[i]=false AND Need[i] ≤ Work", "If found: Work = Work + Allocation[i], Finish[i] = true, add to safe sequence", "Repeat step 3 until no such process exists", "If all Finish[i] = true → Safe state; else → Unsafe"],
        pseudocode: `function bankersAlgorithm(avail, alloc, max):
  need = max - alloc
  work = copy(avail)
  finish = [false] * n
  sequence = []
  repeat:
    found = false
    for i = 0 to n-1:
      if !finish[i] and need[i] <= work:
        work += alloc[i]
        finish[i] = true
        sequence.append(i)
        found = true
  until !found
  return all(finish) ? sequence : "UNSAFE"`,
        expectedOutput: `Processes: 5, Resources: 3
Available: [3, 3, 2]
Safe sequence: P1 → P3 → P4 → P0 → P2`,
        applications: ["Deadlock avoidance in OS", "Resource allocation in databases", "Banking systems (loan approval)", "Cloud resource management"],
        vivaQuestions: [
          { q: "What is a safe state?", a: "A state where there exists at least one sequence of process execution that avoids deadlock." },
          { q: "What are the 4 conditions for deadlock?", a: "Mutual exclusion, Hold and wait, No preemption, Circular wait." },
          { q: "Difference between deadlock prevention and avoidance?", a: "Prevention ensures at least one deadlock condition never holds. Avoidance dynamically checks if granting a request keeps the system safe." },
        ],
        conclusion: "Banker's algorithm provides a systematic way to check for safe states and avoid deadlock by carefully examining resource requests before granting them.",
        timeComplexity: "O(n² × m)", spaceComplexity: "O(n × m)", SimulationComponent: BankersSim,
      },
      {
        id: "os-4", title: "Exp 4: SCAN Disk Scheduling", aim: "To simulate SCAN disk scheduling algorithm and compute total seek time.",
        theory: "SCAN (Elevator algorithm) moves the disk head in one direction, servicing all requests until it reaches the end, then reverses direction. It provides more uniform wait time than FCFS or SSTF.\n\nLike an elevator: goes up servicing all floors, then comes down.",
        algorithm: ["Sort all requests", "Separate requests into those >= head position and those < head position", "Move head in current direction, servicing requests in order", "When end is reached, reverse direction", "Service remaining requests", "Sum up all seek distances"],
        pseudocode: `function SCAN(requests, head, direction):
  sort requests
  right = requests >= head (sorted ascending)
  left = requests < head (sorted descending)
  sequence = [head] + right + left
  totalSeek = sum of |seq[i] - seq[i-1]|
  return totalSeek, sequence`,
        expectedOutput: `Requests: 98 183 37 122 14 124 65 67
Head: 53, Direction: Right
Sequence: 53→65→67→98→122→124→183→37→14
Total Seek: 331`,
        applications: ["Hard disk read/write head scheduling", "Elevator control systems", "Print queue management", "I/O request scheduling in OS"],
        vivaQuestions: [
          { q: "Why is SCAN called the elevator algorithm?", a: "Because the head moves in one direction like an elevator, then reverses, like going up and then down." },
          { q: "What is C-SCAN?", a: "Circular SCAN — after reaching one end, the head jumps back to the beginning without servicing and starts again in the same direction." },
          { q: "Which algorithm has minimum seek time?", a: "SSTF (Shortest Seek Time First) is greedy-optimal for individual requests but may cause starvation." },
        ],
        conclusion: "SCAN provides a fair disk scheduling approach with bounded wait times, avoiding the starvation problem of SSTF while being more efficient than FCFS.",
        timeComplexity: "O(n log n)", spaceComplexity: "O(n)", SimulationComponent: DiskScanSim,
      },
      {
        id: "os-5", title: "Exp 5: First Fit Memory Allocation", aim: "To simulate First Fit contiguous memory allocation strategy.",
        theory: "First Fit is a memory allocation strategy where each process is allocated the first memory block that is large enough. It scans from the beginning of memory and picks the first suitable block.\n\nComparison:\n• First Fit: First block ≥ size (fast)\n• Best Fit: Smallest block ≥ size (least waste)\n• Worst Fit: Largest block (aims to leave usable fragments)",
        algorithm: ["Initialize list of memory blocks with their sizes", "For each process request:", "  Scan blocks from beginning", "  Find first block where size ≥ process size", "  If found, allocate (reduce block size)", "  If not found, process cannot be allocated", "Display allocation results"],
        pseudocode: `function firstFit(blocks, processes):
  for each process p:
    for each block b:
      if b.size >= p.size:
        allocate p to b
        b.size -= p.size
        break
    else: p is not allocated`,
        expectedOutput: `Blocks: [100, 500, 200, 300, 600]
Processes: [212, 417, 112, 426]
P1(212) → Block 2 (500) ✓ Remaining: 288
P2(417) → Block 5 (600) ✓ Remaining: 183
P3(112) → Block 1 (100) ✗ → Block 2 (288) ✓ Remaining: 176
P4(426) → Not allocated ✗`,
        applications: ["Operating system memory management", "File system block allocation", "Warehouse space management", "Parking lot allocation"],
        vivaQuestions: [
          { q: "Advantage of First Fit over Best Fit?", a: "First Fit is faster as it doesn't need to scan all blocks — it stops at the first suitable one." },
          { q: "What is external fragmentation?", a: "Free memory exists in small, non-contiguous blocks that cannot satisfy a large request even though total free memory is sufficient." },
          { q: "How to solve external fragmentation?", a: "Compaction (defragmentation) or paging/segmentation." },
        ],
        conclusion: "First Fit is a simple and fast memory allocation algorithm. While it may cause fragmentation, its speed makes it practical for many systems.",
        timeComplexity: "O(n × m)", spaceComplexity: "O(1)", SimulationComponent: FirstFitSim,
      },
    ],
  },
  {
    id: "cn",
    name: "Computer Networks",
    icon: "🌐",
    experiments: [
      {
        id: "cn-1", title: "Exp 1: CRC Error Detection", aim: "To implement Cyclic Redundancy Check (CRC) for error detection in data transmission.",
        theory: "CRC is an error-detecting code used in digital networks. The sender divides the data by a generator polynomial using XOR division, appends the remainder as check bits, and the receiver verifies by dividing the received data by the same polynomial.\n\nIf the remainder is zero, no error is detected. CRC can detect all single-bit errors, double-bit errors, and burst errors shorter than the generator length.",
        algorithm: ["Append (generator length - 1) zeros to data", "Perform binary XOR division of padded data by generator", "The remainder is the CRC checksum", "Transmitted data = original data + CRC", "Receiver divides received data by generator", "If remainder is 0 → no error; else → error detected"],
        pseudocode: `function CRC_encode(data, generator):
  padded = data + "0" * (len(generator) - 1)
  remainder = XOR_division(padded, generator)
  return data + remainder

function CRC_verify(received, generator):
  remainder = XOR_division(received, generator)
  return remainder == "0...0"`,
        expectedOutput: `Data: 1101011011, Generator: 10011
Padded: 11010110110000
CRC: 1110
Transmitted: 11010110111110
Verification remainder: 0000 → No Error`,
        applications: ["Ethernet frame check sequence (FCS)", "USB data integrity", "ZIP/RAR file verification", "Bluetooth error detection"],
        vivaQuestions: [
          { q: "Can CRC correct errors?", a: "No, CRC only detects errors. Error correction requires codes like Hamming code." },
          { q: "What polynomial is used in Ethernet CRC?", a: "CRC-32 with generator polynomial x³²+x²⁶+x²³+...+1." },
          { q: "What errors can CRC detect?", a: "All single-bit, double-bit, odd-number-of-bit errors, and burst errors shorter than the polynomial degree." },
        ],
        conclusion: "CRC is a robust and efficient error detection mechanism widely used in networking protocols to ensure data integrity during transmission.",
        timeComplexity: "O(n × r)", spaceComplexity: "O(n)", SimulationComponent: CRCSim,
      },
      {
        id: "cn-2", title: "Exp 2: Hamming Code", aim: "To implement Hamming Code for single-bit error detection and correction.",
        theory: "Hamming Code adds redundant parity bits at power-of-2 positions (1, 2, 4, 8...) to detect and correct single-bit errors. Each parity bit covers a specific set of data bit positions.\n\nThe parity bit at position 2^k checks all positions whose binary representation has bit k set.\n\nTo detect the error position, recalculate all parity bits — the XOR of failing parity positions gives the error location.",
        algorithm: ["Determine number of parity bits r where 2^r ≥ m + r + 1", "Place data bits at non-power-of-2 positions", "Calculate each parity bit by XORing covered positions", "To detect errors: recalculate parity bits", "XOR of failed parity positions = error position", "Flip the error bit to correct"],
        pseudocode: `function hamming_encode(data):
  r = min r where 2^r >= len(data) + r + 1
  code = place data at non-power-of-2 positions
  for each parity position p = 2^k:
    code[p] = XOR of all positions with bit k set
  return code

function hamming_detect(received):
  error_pos = 0
  for each parity position p = 2^k:
    if parity check fails: error_pos += p
  if error_pos > 0: flip bit at error_pos`,
        expectedOutput: `Data: 1011001
Parity bits needed: 4, Total bits: 11
P1=1, P2=0, P4=1, P8=0
Encoded: 10110010011
Detection: No error detected`,
        applications: ["ECC memory (RAM)", "Satellite communication", "Data storage systems", "QR code error correction"],
        vivaQuestions: [
          { q: "How many errors can Hamming Code detect/correct?", a: "Detects 2-bit errors and corrects 1-bit errors (SEC-DED with extra parity)." },
          { q: "Why are parity bits at power-of-2 positions?", a: "Each covers a unique combination of bit positions based on binary representation, enabling precise error location." },
          { q: "What is the Hamming distance?", a: "Minimum number of bit positions where two codewords differ. Hamming code has distance 3." },
        ],
        conclusion: "Hamming Code provides efficient single-bit error correction with minimal redundancy, making it essential for reliable data storage and communication systems.",
        timeComplexity: "O(n log n)", spaceComplexity: "O(n)", SimulationComponent: HammingSim,
      },
      {
        id: "cn-3", title: "Exp 3: Stop-and-Wait ARQ", aim: "To simulate Stop-and-Wait ARQ protocol and understand reliable data transfer.",
        theory: "Stop-and-Wait ARQ (Automatic Repeat reQuest) is the simplest flow control protocol. The sender sends one frame and waits for an acknowledgment (ACK) before sending the next frame.\n\nIf the ACK is not received within a timeout period, the sender retransmits the frame. This ensures reliability but has low utilization for high-latency links.",
        algorithm: ["Sender sends Frame 0", "Start timer", "Wait for ACK", "If ACK received before timeout: send next frame", "If timeout: retransmit same frame", "Repeat until all frames sent"],
        pseudocode: `function stopAndWait(frames):
  for i = 0 to |frames|-1:
    repeat:
      send frame[i]
      start timer
      wait for ACK
      if ACK received: break
      if timeout: retransmit frame[i]`,
        expectedOutput: `Frame 0 sent → ACK received
Frame 1 sent → ACK received
Frame 2 sent → Lost! Timeout. Retransmit.
Frame 2 sent → ACK received
Frame 3 sent → ACK received`,
        applications: ["TFTP protocol", "Simple embedded communication", "Bluetooth L2CAP flow control", "Basic serial communication"],
        vivaQuestions: [
          { q: "What is the efficiency of Stop-and-Wait?", a: "1/(1 + 2a) where a = propagation delay / transmission delay. Very low for high-latency links." },
          { q: "What is the difference between Stop-and-Wait and Go-Back-N?", a: "Stop-and-Wait sends one frame at a time. Go-Back-N can send up to N frames before waiting for ACK." },
          { q: "What happens if ACK is lost?", a: "Sender times out and retransmits. Receiver must handle duplicate frames." },
        ],
        conclusion: "Stop-and-Wait is simple and reliable but inefficient for high-bandwidth-delay product links. Sliding window protocols improve utilization.",
        timeComplexity: "O(n)", spaceComplexity: "O(1)", SimulationComponent: StopAndWaitSim,
      },
      {
        id: "cn-4", title: "Exp 4: Sliding Window (Go-Back-N)", aim: "To simulate Go-Back-N sliding window protocol for flow control.",
        theory: "Go-Back-N allows the sender to transmit up to N frames without waiting for individual ACKs (window size = N). If a frame is lost or errored, the sender goes back and retransmits from that frame onward.\n\nThe receiver only accepts frames in order — out-of-order frames are discarded. This simplifies receiver design but wastes bandwidth on retransmissions.",
        algorithm: ["Set window size N", "Send up to N frames", "Wait for ACKs", "If frame i is lost/errored:", "  Sender retransmits frames i, i+1, ..., i+N-1", "Slide window forward as ACKs are received"],
        pseudocode: `function goBackN(frames, windowSize):
  base = 0
  while base < |frames|:
    send frames[base..base+windowSize-1]
    wait for ACKs
    if frame[i] lost:
      go back to frame[i]
      retransmit from i
    else:
      slide window forward`,
        expectedOutput: `Window size: 4
Send 0,1,2,3
Frame 3 LOST
Timeout! Go back to frame 3
Resend 3,4,5,6
ACK received for all`,
        applications: ["HDLC protocol", "TCP flow control (simplified)", "Satellite communication links", "Wi-Fi (802.11) frame retransmission"],
        vivaQuestions: [
          { q: "Max window size in Go-Back-N?", a: "2^m - 1, where m is the number of bits for sequence numbers." },
          { q: "Why is Go-Back-N wasteful?", a: "If one frame is lost, all subsequent frames in the window must be retransmitted even if they were received correctly." },
          { q: "How does Selective Repeat improve over Go-Back-N?", a: "Selective Repeat only retransmits the lost/errored frame, not the entire window." },
        ],
        conclusion: "Go-Back-N improves utilization over Stop-and-Wait by allowing multiple outstanding frames, but retransmitting entire windows on error makes Selective Repeat preferable for error-prone links.",
        timeComplexity: "O(n × w)", spaceComplexity: "O(w)", SimulationComponent: GoBackNSim,
      },
      {
        id: "cn-5", title: "Exp 5: Subnet Calculator", aim: "To compute subnet mask, network address, broadcast address, and host range from an IP/CIDR.",
        theory: "Subnetting divides a large network into smaller sub-networks. Given an IP address and CIDR prefix length, we can compute:\n\n• Subnet Mask: First 'prefix' bits are 1, rest are 0\n• Network Address: IP AND Mask\n• Broadcast Address: Network OR (NOT Mask)\n• Host Range: Network+1 to Broadcast-1\n• Usable Hosts: 2^(32-prefix) - 2",
        algorithm: ["Convert CIDR to subnet mask (prefix 1s, rest 0s)", "Network address = IP AND subnet mask", "Broadcast = Network OR (NOT mask)", "First host = Network + 1", "Last host = Broadcast - 1", "Total hosts = 2^(32-CIDR) - 2"],
        pseudocode: `function subnetCalc(ip, cidr):
  mask = ~0 << (32 - cidr)
  network = ip AND mask
  broadcast = network OR (NOT mask)
  firstHost = network + 1
  lastHost = broadcast - 1
  totalHosts = 2^(32-cidr) - 2
  return {mask, network, broadcast, firstHost, lastHost, totalHosts}`,
        expectedOutput: `IP: 192.168.1.100/24
Subnet Mask: 255.255.255.0
Network: 192.168.1.0
Broadcast: 192.168.1.255
Host Range: 192.168.1.1 - 192.168.1.254
Total Hosts: 254`,
        applications: ["Network design and planning", "IP address management (IPAM)", "Firewall and ACL configuration", "Cloud VPC subnet design"],
        vivaQuestions: [
          { q: "What is CIDR?", a: "Classless Inter-Domain Routing — uses prefix length instead of classful A/B/C boundaries." },
          { q: "Why subtract 2 from total hosts?", a: "Network address (all host bits 0) and broadcast address (all host bits 1) cannot be assigned to hosts." },
          { q: "What is the subnet mask for /28?", a: "255.255.255.240 — provides 14 usable hosts per subnet." },
        ],
        conclusion: "Subnetting is fundamental to network design, allowing efficient IP address utilization and logical network segmentation for security and performance.",
        timeComplexity: "O(1)", spaceComplexity: "O(1)", SimulationComponent: SubnetSim,
      },
    ],
  },
  {
    id: "css",
    name: "Cryptography & System Security",
    icon: "🔐",
    experiments: [
      {
        id: "css-1", title: "Exp 1: Caesar Cipher", aim: "To implement Caesar cipher encryption and decryption and understand substitution ciphers.",
        theory: "Caesar cipher is one of the oldest known encryption techniques. Each letter in the plaintext is shifted by a fixed number (key) of positions in the alphabet.\n\nEncryption: E(x) = (x + k) mod 26\nDecryption: D(x) = (x - k) mod 26\n\nIt has only 25 possible keys, making it vulnerable to brute-force attack.",
        algorithm: ["Take plaintext and shift value (key)", "For each character:", "  If letter: shift by key positions (wrap around at Z/z)", "  If not letter: keep unchanged", "Output the ciphertext"],
        pseudocode: `function caesarEncrypt(text, shift):
  result = ""
  for each char c in text:
    if c is letter:
      base = 'A' if uppercase else 'a'
      result += chr((ord(c) - base + shift) % 26 + base)
    else:
      result += c
  return result`,
        expectedOutput: `Plaintext: HELLO WORLD
Shift: 3
H→K, E→H, L→O, L→O, O→R
Ciphertext: KHOOR ZRUOG`,
        applications: ["ROT13 encoding in forums", "Simple data obfuscation", "Historical military communication", "Teaching cryptography basics"],
        vivaQuestions: [
          { q: "How many possible keys does Caesar cipher have?", a: "25 (shifts 1-25; shift 0 or 26 = no change)." },
          { q: "How can Caesar cipher be broken?", a: "Brute force (try all 25 shifts) or frequency analysis." },
          { q: "What is ROT13?", a: "Caesar cipher with shift=13. Applying it twice returns the original text (self-inverse)." },
        ],
        conclusion: "Caesar cipher demonstrates the basic principle of substitution encryption. While trivially breakable, it introduces fundamental concepts like keys, encryption, and decryption.",
        timeComplexity: "O(n)", spaceComplexity: "O(n)", SimulationComponent: CaesarSim,
      },
      {
        id: "css-2", title: "Exp 2: RSA Algorithm", aim: "To implement RSA public-key cryptosystem and understand asymmetric encryption.",
        theory: "RSA (Rivest-Shamir-Adleman) is based on the difficulty of factoring large semiprimes. It uses two keys — public key (e, n) for encryption and private key (d, n) for decryption.\n\nKey Generation:\n1. Choose two primes p, q → n = p×q\n2. Compute φ(n) = (p-1)(q-1)\n3. Choose e coprime with φ(n)\n4. Compute d = e⁻¹ mod φ(n)\n\nEncrypt: C = M^e mod n\nDecrypt: M = C^d mod n",
        algorithm: ["Choose two large primes p and q", "Compute n = p × q", "Compute φ(n) = (p-1)(q-1)", "Choose e such that 1 < e < φ(n) and gcd(e, φ(n)) = 1", "Compute d such that e × d ≡ 1 (mod φ(n))", "Public key = (e, n), Private key = (d, n)", "Encrypt: C = M^e mod n", "Decrypt: M = C^d mod n"],
        pseudocode: `function RSA_keygen(p, q):
  n = p * q
  phi = (p-1) * (q-1)
  e = choose coprime with phi
  d = modular_inverse(e, phi)
  return (e, n), (d, n)

function encrypt(M, e, n): return M^e mod n
function decrypt(C, d, n): return C^d mod n`,
        expectedOutput: `p=61, q=53 → n=3233, φ(n)=3120
e=17 → d=2753
Public Key: (17, 3233)
Private Key: (2753, 3233)
Message=42 → Encrypted=2557 → Decrypted=42 ✓`,
        applications: ["HTTPS/TLS certificate encryption", "PGP email encryption", "Digital signatures", "Secure key exchange"],
        vivaQuestions: [
          { q: "Why is RSA secure?", a: "Based on the computational difficulty of factoring large numbers (no known polynomial-time algorithm)." },
          { q: "What key sizes are considered secure today?", a: "2048-bit minimum, 4096-bit recommended for high security." },
          { q: "Can RSA be used for digital signatures?", a: "Yes. Sign with private key, verify with public key (reverse of encryption)." },
        ],
        conclusion: "RSA is the cornerstone of modern public-key cryptography, enabling secure communication without pre-shared secrets. Its security relies on the hardness of integer factorization.",
        timeComplexity: "O(n³) key gen", spaceComplexity: "O(n)", SimulationComponent: RSASim,
      },
      {
        id: "css-3", title: "Exp 3: Diffie-Hellman Key Exchange", aim: "To simulate Diffie-Hellman key exchange protocol for establishing shared secrets.",
        theory: "Diffie-Hellman allows two parties to establish a shared secret key over an insecure channel. It relies on the difficulty of computing discrete logarithms.\n\nProtocol:\n1. Agree on public values: prime p and generator g\n2. Alice picks private a, computes A = g^a mod p\n3. Bob picks private b, computes B = g^b mod p\n4. Exchange A and B publicly\n5. Shared secret: Alice computes B^a mod p, Bob computes A^b mod p\n6. Both get the same value: g^(ab) mod p",
        algorithm: ["Choose public prime p and generator g", "Alice selects private key a, computes A = g^a mod p", "Bob selects private key b, computes B = g^b mod p", "Alice and Bob exchange A and B", "Alice computes shared secret: S = B^a mod p", "Bob computes shared secret: S = A^b mod p", "Both arrive at the same shared secret S = g^(ab) mod p"],
        pseudocode: `function diffieHellman(p, g, a, b):
  A = g^a mod p  // Alice's public value
  B = g^b mod p  // Bob's public value
  secret_A = B^a mod p  // Alice's computation
  secret_B = A^b mod p  // Bob's computation
  assert secret_A == secret_B
  return secret_A`,
        expectedOutput: `p=23, g=5
Alice: a=6, A = 5^6 mod 23 = 8
Bob: b=15, B = 5^15 mod 23 = 19
Alice's secret: 19^6 mod 23 = 2
Bob's secret: 8^15 mod 23 = 2
✓ Shared secret = 2`,
        applications: ["TLS/SSL key exchange", "VPN tunnel setup (IPsec)", "SSH key exchange", "Signal protocol (Double Ratchet)"],
        vivaQuestions: [
          { q: "Is DH vulnerable to MITM attacks?", a: "Yes, without authentication. An attacker can intercept and substitute values. Authentication (certificates) prevents this." },
          { q: "What is the discrete logarithm problem?", a: "Given g, p, and A=g^a mod p, finding a is computationally hard for large p." },
          { q: "What is Perfect Forward Secrecy?", a: "Using ephemeral DH keys so that compromising long-term keys doesn't compromise past session keys." },
        ],
        conclusion: "Diffie-Hellman enables secure key exchange without prior shared secrets, forming the foundation of modern secure communication protocols.",
        timeComplexity: "O(n³) modexp", spaceComplexity: "O(1)", SimulationComponent: DHSim,
      },
      {
        id: "css-4", title: "Exp 4: SHA Hash Function", aim: "To understand SHA-1 hashing algorithm and its application in data integrity.",
        theory: "SHA-1 (Secure Hash Algorithm 1) produces a 160-bit (40 hex character) hash digest from any input. It processes data in 512-bit blocks through 80 rounds of bitwise operations.\n\nProperties of a good hash function:\n1. Deterministic: same input → same output\n2. Fast computation\n3. Pre-image resistance: hard to find input from hash\n4. Collision resistance: hard to find two inputs with same hash\n5. Avalanche effect: small input change → large hash change",
        algorithm: ["Pad message to multiple of 512 bits", "Initialize 5 hash values (h0-h4)", "For each 512-bit block:", "  Expand 16 words to 80 words", "  Execute 80 rounds with different functions per quarter", "  Each round: temp = (a<<<5) + f(b,c,d) + e + K + W[i]", "  Add round results to hash values", "Concatenate final h0-h4 as 160-bit digest"],
        pseudocode: `function SHA1(message):
  pad message to 512-bit boundary
  h0..h4 = initial hash values
  for each 512-bit block:
    W[0..15] = block words
    W[16..79] = expand using XOR and rotate
    a,b,c,d,e = h0..h4
    for i = 0 to 79:
      temp = leftrotate(a,5) + f(b,c,d) + e + K[i] + W[i]
      e=d; d=c; c=leftrotate(b,30); b=a; a=temp
    h0+=a; h1+=b; h2+=c; h3+=d; h4+=e
  return h0||h1||h2||h3||h4`,
        expectedOutput: `Input: "hello"
ASCII: [104, 101, 108, 108, 111]
Steps: Pad → Initialize h0-h4 → 80 rounds
SHA-1 digest: aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d`,
        applications: ["Git commit hashing", "File integrity verification", "Digital certificate fingerprints", "HMAC-based authentication"],
        vivaQuestions: [
          { q: "Is SHA-1 still secure?", a: "No. SHA-1 collisions have been demonstrated (SHAttered attack, 2017). SHA-256 or SHA-3 should be used." },
          { q: "What is the avalanche effect?", a: "A small change in input (even 1 bit) drastically changes the hash output — ideally ~50% of bits change." },
          { q: "Difference between hashing and encryption?", a: "Hashing is one-way (cannot be reversed). Encryption is two-way (can decrypt with key)." },
        ],
        conclusion: "Hash functions like SHA-1 are essential for data integrity, authentication, and digital signatures. Always use SHA-256 or better for security-critical applications.",
        timeComplexity: "O(n)", spaceComplexity: "O(1)", SimulationComponent: SHA1Sim,
      },
      {
        id: "css-5", title: "Exp 5: Digital Signature", aim: "To implement RSA-based digital signature generation and verification.",
        theory: "A digital signature provides authentication, integrity, and non-repudiation. Using RSA:\n\n1. Signing: Hash the message, encrypt hash with sender's private key → signature\n2. Verification: Decrypt signature with sender's public key, compare with hash of received message\n\nIf hashes match, the message is authentic and unaltered.",
        algorithm: ["Generate RSA key pair (public and private)", "Sender computes hash H(M) of message M", "Sender signs: S = H(M)^d mod n (encrypt hash with private key)", "Send message M and signature S", "Receiver computes H(M') of received message", "Receiver verifies: H' = S^e mod n (decrypt signature with public key)", "If H(M') == H' → signature valid; else → invalid"],
        pseudocode: `function sign(message, privateKey):
  hash = H(message)
  signature = hash^d mod n
  return signature

function verify(message, signature, publicKey):
  hash = H(message)
  decrypted = signature^e mod n
  return hash == decrypted`,
        expectedOutput: `Message: "Hello"
Hash H(M) = 14
Signature S = 14^3 mod 33 = 5
Verify: S^7 mod 33 = 14 = H(M) ✓ Valid!
Tampered "Hallo": H = 19 ≠ 14 ✗ Invalid!`,
        applications: ["PDF/document signing", "Software code signing", "Email authentication (S/MIME)", "Blockchain transaction verification"],
        vivaQuestions: [
          { q: "What is non-repudiation?", a: "The signer cannot deny signing, since only their private key could have produced the signature." },
          { q: "Why hash before signing?", a: "RSA is slow for large data. Hashing reduces the message to a fixed-size digest, making signing efficient." },
          { q: "What is a certificate authority (CA)?", a: "A trusted entity that binds public keys to identities by issuing digital certificates." },
        ],
        conclusion: "Digital signatures ensure message authenticity, integrity, and non-repudiation — fundamental to secure electronic communication and legal validity of digital documents.",
        timeComplexity: "O(n)", spaceComplexity: "O(1)", SimulationComponent: DigitalSigSim,
      },
    ],
  },
  {
    id: "ai",
    name: "Artificial Intelligence",
    icon: "🤖",
    experiments: [
      {
        id: "ai-1", title: "Exp 1: BFS (Breadth-First Search)", aim: "To implement BFS graph traversal and understand level-order exploration.",
        theory: "BFS explores a graph level by level using a FIFO queue. Starting from a source node, it visits all neighbors at distance 1, then distance 2, and so on.\n\nBFS guarantees the shortest path in unweighted graphs. It uses a 'visited' set to avoid cycles and a queue for frontier management.\n\nTime: O(V + E), Space: O(V) for the queue and visited set.",
        algorithm: ["Initialize queue with source node", "Mark source as visited", "While queue is not empty:", "  Dequeue a node u", "  Process u", "  For each unvisited neighbor v of u:", "    Mark v as visited", "    Enqueue v"],
        pseudocode: `function BFS(graph, source):
  queue = [source]
  visited = {source}
  while queue not empty:
    u = queue.dequeue()
    process(u)
    for each neighbor v of u:
      if v not in visited:
        visited.add(v)
        queue.enqueue(v)`,
        expectedOutput: `Graph: A→[B,C], B→[D,E], C→[F], E→[F]
BFS from A:
Level 0: A
Level 1: B, C
Level 2: D, E, F
Order: A → B → C → D → E → F`,
        applications: ["Social network friend suggestions", "Web crawler (level-by-level)", "GPS shortest path (unweighted)", "Network broadcast protocols"],
        vivaQuestions: [
          { q: "BFS vs DFS — when to use which?", a: "BFS for shortest path in unweighted graphs. DFS for topological sort, cycle detection, and when memory is limited." },
          { q: "Data structure used in BFS?", a: "Queue (FIFO) for the frontier, plus a visited set/array." },
          { q: "Can BFS detect cycles?", a: "Yes. If a neighbor is already visited and is not the parent, a cycle exists (for undirected graphs)." },
        ],
        conclusion: "BFS is a fundamental graph traversal algorithm that guarantees shortest paths in unweighted graphs and forms the basis for many AI search strategies.",
        timeComplexity: "O(V + E)", spaceComplexity: "O(V)", SimulationComponent: BFSSim,
      },
      {
        id: "ai-2", title: "Exp 2: DFS (Depth-First Search)", aim: "To implement DFS traversal and understand deep exploration strategy.",
        theory: "DFS explores as far as possible along each branch before backtracking. It uses a stack (or recursion) and visits nodes in a depth-first manner.\n\nDFS is useful for:\n• Topological sorting\n• Cycle detection\n• Finding connected components\n• Solving puzzles (mazes, Sudoku)\n\nUnlike BFS, DFS does NOT guarantee shortest path.",
        algorithm: ["Start from source node", "Mark current node as visited", "Process current node", "For each unvisited neighbor:", "  Recursively call DFS on neighbor", "Backtrack when no unvisited neighbors remain"],
        pseudocode: `function DFS(graph, node, visited):
  visited.add(node)
  process(node)
  for each neighbor v of node:
    if v not in visited:
      DFS(graph, v, visited)`,
        expectedOutput: `Graph: A→[B,C], B→[D,E], C→[F], E→[F]
DFS from A:
Visit: A
  Visit: B
    Visit: D
    Visit: E
      Visit: F
  Visit: C (F already visited)
Order: A → B → D → E → F → C`,
        applications: ["Maze solving algorithms", "Topological sorting (DAG)", "Cycle detection in graphs", "Puzzle solving (Sudoku, N-Queens)"],
        vivaQuestions: [
          { q: "What is the space complexity of DFS?", a: "O(V) for the visited set + O(h) for recursion stack where h is the maximum depth." },
          { q: "How to detect a cycle using DFS?", a: "Maintain a recursion stack. If a neighbor is in the current recursion stack, a cycle exists." },
          { q: "What is topological sort?", a: "Linear ordering of vertices such that for every edge (u,v), u comes before v. Only possible in DAGs." },
        ],
        conclusion: "DFS is a versatile traversal algorithm essential for topological sorting, cycle detection, and solving constraint satisfaction problems through backtracking.",
        timeComplexity: "O(V + E)", spaceComplexity: "O(V)", SimulationComponent: DFSSim,
      },
      {
        id: "ai-3", title: "Exp 3: A* Search Algorithm", aim: "To implement A* search with heuristics and find optimal paths.",
        theory: "A* is an informed search algorithm that combines the cost to reach a node (g) with a heuristic estimate to the goal (h). It uses f(n) = g(n) + h(n) to prioritize nodes.\n\nA* is optimal and complete when the heuristic is admissible (never overestimates) and consistent (satisfies triangle inequality).\n\nCommon heuristics:\n• Manhattan distance (grid): |x1-x2| + |y1-y2|\n• Euclidean distance: √((x1-x2)² + (y1-y2)²)",
        algorithm: ["Initialize open list with start node (f = h)", "Initialize closed list as empty", "While open list is not empty:", "  Pick node with lowest f value", "  If goal reached, return path", "  Move node to closed list", "  For each neighbor:", "    Calculate g, h, f", "    If better path found, update and add to open list"],
        pseudocode: `function aStar(start, goal):
  open = PriorityQueue({start, g=0, h=h(start)})
  closed = {}
  while open not empty:
    current = open.extractMin()
    if current == goal: return path
    closed.add(current)
    for each neighbor n:
      if n in closed: continue
      g_new = current.g + cost(current, n)
      if g_new < n.g:
        n.g = g_new
        n.f = g_new + h(n)
        open.add(n)`,
        expectedOutput: `5×5 Grid, Start: (0,0), Goal: (4,4)
Expand (0,0): g=0, h=8, f=8
Expand (1,0): g=1, h=7, f=8
Expand (2,0): g=2, h=6, f=8
...
Goal reached! Path cost: 8`,
        applications: ["Video game pathfinding (NPCs)", "Robot navigation", "Google Maps route planning", "Network packet routing"],
        vivaQuestions: [
          { q: "What makes A* optimal?", a: "An admissible heuristic that never overestimates the actual cost to the goal." },
          { q: "What happens if h(n) = 0?", a: "A* degenerates to Dijkstra's algorithm — uniformed cost search." },
          { q: "What if h(n) >> g(n)?", a: "A* behaves like Greedy Best-First Search — fast but not guaranteed optimal." },
        ],
        conclusion: "A* combines the completeness of BFS with the efficiency of heuristic search, making it the gold standard for optimal pathfinding in AI applications.",
        timeComplexity: "O(b^d)", spaceComplexity: "O(b^d)", SimulationComponent: AStarSim,
      },
      {
        id: "ai-4", title: "Exp 4: Minimax with Alpha-Beta Pruning", aim: "To implement Minimax algorithm for game trees with alpha-beta pruning optimization.",
        theory: "Minimax is a decision-making algorithm for two-player zero-sum games. It assumes both players play optimally — MAX tries to maximize the score, MIN tries to minimize it.\n\nAlpha-Beta Pruning optimizes Minimax by cutting off branches that cannot affect the final decision:\n• α (alpha): best value MAX can guarantee (initially -∞)\n• β (beta): best value MIN can guarantee (initially +∞)\n• Prune when α ≥ β",
        algorithm: ["Build the game tree to desired depth", "At leaf nodes, evaluate position using heuristic", "At MAX nodes: choose maximum of children values", "At MIN nodes: choose minimum of children values", "Alpha-Beta: maintain α and β bounds", "Prune subtree if α ≥ β (no better outcome possible)", "Return the optimal value at root"],
        pseudocode: `function minimax(node, depth, isMax, α, β):
  if depth == 0 or terminal: return evaluate(node)
  if isMax:
    value = -∞
    for each child:
      value = max(value, minimax(child, depth-1, false, α, β))
      α = max(α, value)
      if α >= β: break  // β-cutoff
    return value
  else:
    value = +∞
    for each child:
      value = min(value, minimax(child, depth-1, true, α, β))
      β = min(β, value)
      if α >= β: break  // α-cutoff
    return value`,
        expectedOutput: `Game tree leaf values: [[3,5],[6,9]],[[1,2],[0,-1]]
MIN level: min(3,5)=3, min(6,9)=6, min(1,2)=1, min(0,-1)=-1
MAX level: max(3,6)=6, max(1,-1)=1
Root (MAX): max(6,1) = 6`,
        applications: ["Chess engines (Stockfish)", "Tic-Tac-Toe AI", "Checkers/Draughts", "Go (with Monte Carlo Tree Search)"],
        vivaQuestions: [
          { q: "How much does alpha-beta pruning improve?", a: "In the best case, it reduces branching factor from b to √b, effectively doubling the searchable depth." },
          { q: "What is a zero-sum game?", a: "A game where one player's gain is exactly the other's loss — the sum of outcomes is always zero." },
          { q: "Can Minimax work for more than 2 players?", a: "Standard Minimax is for 2 players. For multi-player games, use Maxⁿ or coalition-based approaches." },
        ],
        conclusion: "Minimax with alpha-beta pruning is the foundation of game AI, enabling efficient optimal play in adversarial settings by eliminating provably irrelevant subtrees.",
        timeComplexity: "O(b^(d/2)) with pruning", spaceComplexity: "O(d)", SimulationComponent: MinimaxSim,
      },
      {
        id: "ai-5", title: "Exp 5: K-NN Classification", aim: "To implement K-Nearest Neighbors algorithm for supervised classification.",
        theory: "K-NN is a simple, non-parametric classification algorithm. To classify a new point:\n1. Compute distance to all training points\n2. Select K nearest neighbors\n3. Majority vote determines the class\n\nK-NN is a lazy learner — it doesn't build a model during training, instead using the entire dataset at prediction time.\n\nCommon distance metrics: Euclidean, Manhattan, Minkowski.",
        algorithm: ["Store all training examples", "For a new test point:", "  Compute distance to every training point", "  Sort by distance (ascending)", "  Select K nearest neighbors", "  Count class labels among K neighbors", "  Assign the majority class"],
        pseudocode: `function KNN(train, test_point, K):
  distances = []
  for each (x, label) in train:
    d = euclidean_distance(test_point, x)
    distances.append((d, label))
  distances.sort()
  neighbors = distances[:K]
  counts = count labels in neighbors
  return label with max count`,
        expectedOutput: `Training: (1,1)=A, (2,1)=A, (1,2)=A, (5,5)=B, (6,5)=B, (5,6)=B
Test: (3,3), K=3
Distances: sorted by proximity
3 nearest: A(2.83), A(2.24), A(2.83)
Vote: A=3, B=0
Predicted: A`,
        applications: ["Recommendation systems (collaborative filtering)", "Medical diagnosis (symptom matching)", "Handwriting recognition", "Anomaly detection"],
        vivaQuestions: [
          { q: "How to choose K?", a: "Use cross-validation. Small K → overfitting, large K → underfitting. Common choice: √n." },
          { q: "Is K-NN sensitive to feature scaling?", a: "Yes. Features with larger ranges dominate distance calculations. Always normalize/standardize features." },
          { q: "Time complexity of K-NN prediction?", a: "O(n × d) where n = training samples, d = dimensions. Can be improved with KD-trees to O(log n)." },
        ],
        conclusion: "K-NN is an intuitive classification algorithm that works well for small to medium datasets. Its simplicity makes it an excellent baseline and learning tool for machine learning.",
        timeComplexity: "O(n × d)", spaceComplexity: "O(n)", SimulationComponent: KNNSim,
      },
    ],
  },
];
