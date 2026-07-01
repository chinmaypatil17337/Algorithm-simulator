// Disk Scheduling Algorithm Logic

export interface DiskResult {
  sequence: number[];
  totalSeekTime: number;
  seekDistances: number[];
}

export function diskFcfs(requests: number[], head: number): DiskResult {
  const sequence = [head, ...requests];
  const seekDistances: number[] = [];
  let total = 0;
  for (let i = 1; i < sequence.length; i++) {
    const d = Math.abs(sequence[i] - sequence[i - 1]);
    seekDistances.push(d);
    total += d;
  }
  return { sequence, totalSeekTime: total, seekDistances };
}

export function sstf(requests: number[], head: number): DiskResult {
  const remaining = [...requests];
  const sequence = [head];
  const seekDistances: number[] = [];
  let total = 0;
  let current = head;

  while (remaining.length > 0) {
    let minDist = Infinity;
    let minIdx = 0;
    for (let i = 0; i < remaining.length; i++) {
      const d = Math.abs(remaining[i] - current);
      if (d < minDist) {
        minDist = d;
        minIdx = i;
      }
    }
    sequence.push(remaining[minIdx]);
    seekDistances.push(minDist);
    total += minDist;
    current = remaining[minIdx];
    remaining.splice(minIdx, 1);
  }

  return { sequence, totalSeekTime: total, seekDistances };
}

export function scan(requests: number[], head: number, direction: "left" | "right", maxCylinder: number): DiskResult {
  const sorted = [...requests].sort((a, b) => a - b);
  const left = sorted.filter((r) => r < head);
  const right = sorted.filter((r) => r >= head);

  let sequence: number[];
  if (direction === "right") {
    sequence = [head, ...right, maxCylinder, ...left.reverse()];
  } else {
    sequence = [head, ...left.reverse(), 0, ...right];
  }

  // Remove duplicates at boundaries
  sequence = sequence.filter((v, i, a) => i === 0 || v !== a[i - 1]);

  const seekDistances: number[] = [];
  let total = 0;
  for (let i = 1; i < sequence.length; i++) {
    const d = Math.abs(sequence[i] - sequence[i - 1]);
    seekDistances.push(d);
    total += d;
  }

  return { sequence, totalSeekTime: total, seekDistances };
}

export function cscan(requests: number[], head: number, maxCylinder: number): DiskResult {
  const sorted = [...requests].sort((a, b) => a - b);
  const right = sorted.filter((r) => r >= head);
  const left = sorted.filter((r) => r < head);

  const sequence = [head, ...right, maxCylinder, 0, ...left];
  const filtered = sequence.filter((v, i, a) => i === 0 || v !== a[i - 1]);

  const seekDistances: number[] = [];
  let total = 0;
  for (let i = 1; i < filtered.length; i++) {
    const d = Math.abs(filtered[i] - filtered[i - 1]);
    seekDistances.push(d);
    total += d;
  }

  return { sequence: filtered, totalSeekTime: total, seekDistances };
}
