// Backtracking Algorithm Step-by-Step Logic

export interface NQueensStep {
  board: number[][];
  row: number;
  col: number;
  action: "place" | "remove" | "check" | "done";
  explanation: string;
  detail: string;
}

export function nQueensSteps(n: number): NQueensStep[] {
  const board = Array.from({ length: n }, () => Array(n).fill(0));
  const steps: NQueensStep[] = [];

  steps.push({ board: board.map(r => [...r]), row: -1, col: -1, action: "check",
    explanation: `Solving ${n}-Queens problem`,
    detail: `Place ${n} queens on ${n}×${n} board such that no two attack each other` });

  function isSafe(b: number[][], row: number, col: number): boolean {
    for (let i = 0; i < row; i++) if (b[i][col] === 1) return false;
    for (let i = row - 1, j = col - 1; i >= 0 && j >= 0; i--, j--) if (b[i][j] === 1) return false;
    for (let i = row - 1, j = col + 1; i >= 0 && j < n; i--, j++) if (b[i][j] === 1) return false;
    return true;
  }

  function solve(b: number[][], row: number): boolean {
    if (row === n) {
      steps.push({ board: b.map(r => [...r]), row: -1, col: -1, action: "done",
        explanation: "Solution found! All queens placed safely.",
        detail: `Queens at: ${b.map((r, i) => `(${i},${r.indexOf(1)})`).join(", ")}` });
      return true;
    }

    for (let col = 0; col < n; col++) {
      const safe = isSafe(b, row, col);
      steps.push({ board: b.map(r => [...r]), row, col, action: "check",
        explanation: `Row ${row}, Col ${col}: ${safe ? "Safe ✓" : "Not safe ✗"}`,
        detail: safe ? "No conflicts found" : "Conflicts with existing queen(s)" });

      if (safe) {
        b[row][col] = 1;
        steps.push({ board: b.map(r => [...r]), row, col, action: "place",
          explanation: `Place queen at (${row}, ${col})`,
          detail: `Row ${row} queen placed. Moving to row ${row + 1}` });

        if (solve(b, row + 1)) return true;

        b[row][col] = 0;
        steps.push({ board: b.map(r => [...r]), row, col, action: "remove",
          explanation: `Backtrack: Remove queen from (${row}, ${col})`,
          detail: "No valid position in next row. Try next column." });
      }
    }
    return false;
  }

  solve(board, 0);
  return steps;
}

export interface SubsetSumStep {
  set: number[];
  target: number;
  currentSubset: number[];
  index: number;
  currentSum: number;
  action: "include" | "exclude" | "found" | "backtrack";
  explanation: string;
  detail: string;
}

export function subsetSumSteps(set: number[], target: number): SubsetSumStep[] {
  const steps: SubsetSumStep[] = [];
  const sorted = [...set].sort((a, b) => a - b);

  steps.push({ set: sorted, target, currentSubset: [], index: -1, currentSum: 0, action: "include",
    explanation: `Finding subsets of [${sorted}] that sum to ${target}`,
    detail: `Set size: ${sorted.length}` });

  const solutions: number[][] = [];

  function solve(idx: number, subset: number[], sum: number) {
    if (sum === target) {
      solutions.push([...subset]);
      steps.push({ set: sorted, target, currentSubset: [...subset], index: idx, currentSum: sum, action: "found",
        explanation: `Found! {${subset.join(", ")}} = ${target}`,
        detail: `Solution #${solutions.length}` });
      return;
    }
    if (idx >= sorted.length || sum > target) {
      if (subset.length > 0) {
        steps.push({ set: sorted, target, currentSubset: [...subset], index: idx, currentSum: sum, action: "backtrack",
          explanation: sum > target ? `Sum ${sum} > ${target}, backtrack` : `End of set, backtrack`,
          detail: `Current subset: {${subset.join(", ")}}` });
      }
      return;
    }

    // Include
    subset.push(sorted[idx]);
    steps.push({ set: sorted, target, currentSubset: [...subset], index: idx, currentSum: sum + sorted[idx], action: "include",
      explanation: `Include ${sorted[idx]} → sum = ${sum + sorted[idx]}`,
      detail: `Subset: {${subset.join(", ")}}` });
    solve(idx + 1, subset, sum + sorted[idx]);

    // Exclude
    subset.pop();
    steps.push({ set: sorted, target, currentSubset: [...subset], index: idx, currentSum: sum, action: "exclude",
      explanation: `Exclude ${sorted[idx]} → sum stays ${sum}`,
      detail: `Subset: {${subset.join(", ")}}` });
    solve(idx + 1, subset, sum);
  }

  solve(0, [], 0);
  return steps;
}

export interface GraphColorStep {
  colors: number[];
  node: number;
  color: number;
  action: "try" | "assign" | "backtrack" | "done";
  explanation: string;
  detail: string;
}

export function graphColoringSteps(n: number, edges: [number, number][], numColors: number): GraphColorStep[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
  const colors = Array(n).fill(0);
  const steps: GraphColorStep[] = [];

  steps.push({ colors: [...colors], node: -1, color: 0, action: "try",
    explanation: `Graph coloring: ${n} nodes, ${numColors} colors`,
    detail: `Edges: ${edges.map(([a,b]) => `${a}-${b}`).join(", ")}` });

  function isSafe(node: number, c: number): boolean {
    return adj[node].every(nb => colors[nb] !== c);
  }

  function solve(node: number): boolean {
    if (node === n) {
      steps.push({ colors: [...colors], node: -1, color: 0, action: "done",
        explanation: "Solution found!",
        detail: `Colors: [${colors.join(", ")}]` });
      return true;
    }

    for (let c = 1; c <= numColors; c++) {
      const safe = isSafe(node, c);
      steps.push({ colors: [...colors], node, color: c, action: "try",
        explanation: `Node ${node}: try color ${c} — ${safe ? "valid" : "conflict"}`,
        detail: safe ? `No adjacent node has color ${c}` : `Adjacent node already has color ${c}` });

      if (safe) {
        colors[node] = c;
        steps.push({ colors: [...colors], node, color: c, action: "assign",
          explanation: `Assign color ${c} to node ${node}`,
          detail: `Move to node ${node + 1}` });

        if (solve(node + 1)) return true;
        colors[node] = 0;
        steps.push({ colors: [...colors], node, color: c, action: "backtrack",
          explanation: `Backtrack: uncolor node ${node}`,
          detail: "No valid coloring found ahead" });
      }
    }
    return false;
  }

  solve(0);
  return steps;
}
