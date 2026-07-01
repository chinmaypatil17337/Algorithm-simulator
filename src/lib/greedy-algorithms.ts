// Greedy Algorithm Step-by-Step Logic

export interface KnapsackItem { id: number; weight: number; value: number; }

export interface KnapsackStep {
  items: (KnapsackItem & { ratio: number; fraction: number })[];
  currentIdx: number;
  capacity: number;
  remainingCap: number;
  totalValue: number;
  explanation: string;
  detail: string;
}

export function fractionalKnapsackSteps(items: KnapsackItem[], capacity: number): KnapsackStep[] {
  const sorted = items.map(it => ({ ...it, ratio: it.value / it.weight, fraction: 0 }))
    .sort((a, b) => b.ratio - a.ratio);
  const steps: KnapsackStep[] = [];
  let rem = capacity, total = 0;

  steps.push({ items: sorted.map(i => ({ ...i })), currentIdx: -1, capacity, remainingCap: rem, totalValue: 0,
    explanation: "Items sorted by value/weight ratio (descending)",
    detail: `Ratios: ${sorted.map(i => `Item${i.id}=${i.ratio.toFixed(2)}`).join(", ")}` });

  for (let i = 0; i < sorted.length && rem > 0; i++) {
    const it = sorted[i];
    if (it.weight <= rem) {
      it.fraction = 1;
      rem -= it.weight;
      total += it.value;
      steps.push({ items: sorted.map(x => ({ ...x })), currentIdx: i, capacity, remainingCap: rem, totalValue: total,
        explanation: `Take all of Item ${it.id} (weight=${it.weight}, value=${it.value})`,
        detail: `Full item fits. Remaining capacity: ${rem}` });
    } else {
      it.fraction = rem / it.weight;
      total += it.value * it.fraction;
      steps.push({ items: sorted.map(x => ({ ...x })), currentIdx: i, capacity, remainingCap: 0, totalValue: total,
        explanation: `Take ${(it.fraction * 100).toFixed(1)}% of Item ${it.id}`,
        detail: `Only ${rem} capacity left. Fraction = ${rem}/${it.weight} = ${it.fraction.toFixed(3)}. Value gained = ${(it.value * it.fraction).toFixed(2)}` });
      rem = 0;
    }
  }

  steps.push({ items: sorted.map(x => ({ ...x })), currentIdx: -1, capacity, remainingCap: rem, totalValue: total,
    explanation: `Done! Maximum value = ${total.toFixed(2)}`,
    detail: `Knapsack filled. Total value achieved: ${total.toFixed(2)}` });
  return steps;
}

export interface Job { id: string; deadline: number; profit: number; }

export interface JobStep {
  jobs: Job[];
  slots: (string | null)[];
  currentJob: number;
  totalProfit: number;
  explanation: string;
  detail: string;
}

export function jobSequencingSteps(jobs: Job[]): JobStep[] {
  const sorted = [...jobs].sort((a, b) => b.profit - a.profit);
  const maxDeadline = Math.max(...sorted.map(j => j.deadline));
  const slots: (string | null)[] = Array(maxDeadline).fill(null);
  const steps: JobStep[] = [];
  let profit = 0;

  steps.push({ jobs: sorted, slots: [...slots], currentJob: -1, totalProfit: 0,
    explanation: "Jobs sorted by profit (descending)",
    detail: `${sorted.map(j => `${j.id}(p=${j.profit},d=${j.deadline})`).join(", ")}` });

  for (let i = 0; i < sorted.length; i++) {
    const job = sorted[i];
    let placed = false;
    for (let s = Math.min(job.deadline, maxDeadline) - 1; s >= 0; s--) {
      if (!slots[s]) {
        slots[s] = job.id;
        profit += job.profit;
        placed = true;
        steps.push({ jobs: sorted, slots: [...slots], currentJob: i, totalProfit: profit,
          explanation: `${job.id} placed in slot ${s + 1} (deadline=${job.deadline})`,
          detail: `Profit += ${job.profit}. Total = ${profit}` });
        break;
      }
    }
    if (!placed) {
      steps.push({ jobs: sorted, slots: [...slots], currentJob: i, totalProfit: profit,
        explanation: `${job.id} cannot be scheduled (no free slot before deadline ${job.deadline})`,
        detail: `All slots up to deadline ${job.deadline} are taken. Job skipped.` });
    }
  }

  steps.push({ jobs: sorted, slots: [...slots], currentJob: -1, totalProfit: profit,
    explanation: `Done! Total profit = ${profit}`,
    detail: `Scheduled: ${slots.filter(Boolean).join(", ")}` });
  return steps;
}

// Huffman coding step-by-step
export interface HuffmanNode { char: string; freq: number; left?: HuffmanNode; right?: HuffmanNode; }

export interface HuffmanStep {
  queue: { char: string; freq: number }[];
  merged?: { left: string; right: string; result: string; freq: number };
  codes: Record<string, string>;
  explanation: string;
  detail: string;
}

export function huffmanSteps(chars: { char: string; freq: number }[]): HuffmanStep[] {
  const steps: HuffmanStep[] = [];
  const nodes: HuffmanNode[] = chars.map(c => ({ ...c }));
  nodes.sort((a, b) => a.freq - b.freq);

  steps.push({ queue: nodes.map(n => ({ char: n.char, freq: n.freq })), codes: {},
    explanation: "Initial frequency queue (sorted)",
    detail: nodes.map(n => `${n.char}:${n.freq}`).join(", ") });

  while (nodes.length > 1) {
    const left = nodes.shift()!;
    const right = nodes.shift()!;
    const merged: HuffmanNode = { char: `(${left.char}${right.char})`, freq: left.freq + right.freq, left, right };
    nodes.push(merged);
    nodes.sort((a, b) => a.freq - b.freq);

    steps.push({
      queue: nodes.map(n => ({ char: n.char, freq: n.freq })),
      merged: { left: left.char, right: right.char, result: merged.char, freq: merged.freq },
      codes: {},
      explanation: `Merge '${left.char}' (${left.freq}) + '${right.char}' (${right.freq}) = ${merged.freq}`,
      detail: `New node: ${merged.char} with frequency ${merged.freq}` });
  }

  // Generate codes
  const codes: Record<string, string> = {};
  function genCodes(node: HuffmanNode, code: string) {
    if (!node.left && !node.right) { codes[node.char] = code || "0"; return; }
    if (node.left) genCodes(node.left, code + "0");
    if (node.right) genCodes(node.right, code + "1");
  }
  if (nodes[0]) genCodes(nodes[0], "");

  steps.push({ queue: [], codes,
    explanation: "Huffman codes generated!",
    detail: Object.entries(codes).map(([c, cd]) => `${c}=${cd}`).join(", ") });
  return steps;
}
