// Dynamic Programming Step-by-Step Logic

export interface KnapsackDPStep {
  dp: number[][];
  i: number;
  w: number;
  explanation: string;
  detail: string;
  selected: boolean;
}

export function knapsack01Steps(weights: number[], values: number[], capacity: number): KnapsackDPStep[] {
  const n = weights.length;
  const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));
  const steps: KnapsackDPStep[] = [];

  steps.push({ dp: dp.map(r => [...r]), i: -1, w: -1,
    explanation: "Initialize DP table with zeros",
    detail: `${n} items, capacity = ${capacity}`, selected: false });

  for (let i = 1; i <= n; i++) {
    for (let w = 1; w <= capacity; w++) {
      if (weights[i - 1] <= w) {
        const include = values[i - 1] + dp[i - 1][w - weights[i - 1]];
        const exclude = dp[i - 1][w];
        dp[i][w] = Math.max(include, exclude);
        if (dp[i][w] !== exclude) {
          steps.push({ dp: dp.map(r => [...r]), i, w, selected: true,
            explanation: `Item ${i} (w=${weights[i-1]},v=${values[i-1]}): Include → ${include} > Exclude → ${exclude}`,
            detail: `dp[${i}][${w}] = ${dp[i][w]}` });
        }
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  steps.push({ dp: dp.map(r => [...r]), i: -1, w: -1, selected: false,
    explanation: `Maximum value = ${dp[n][capacity]}`,
    detail: "0/1 Knapsack complete!" });
  return steps;
}

export interface LCSStep {
  dp: number[][];
  i: number;
  j: number;
  explanation: string;
  detail: string;
  match: boolean;
}

export function lcsSteps(a: string, b: string): LCSStep[] {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  const steps: LCSStep[] = [];

  steps.push({ dp: dp.map(r => [...r]), i: -1, j: -1, match: false,
    explanation: `Finding LCS of "${a}" and "${b}"`,
    detail: `Lengths: ${m} and ${n}` });

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
        steps.push({ dp: dp.map(r => [...r]), i, j, match: true,
          explanation: `'${a[i-1]}' = '${b[j-1]}' → dp[${i}][${j}] = dp[${i-1}][${j-1}] + 1 = ${dp[i][j]}`,
          detail: "Characters match! Extend diagonal" });
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        if (dp[i][j] > 0) {
          steps.push({ dp: dp.map(r => [...r]), i, j, match: false,
            explanation: `'${a[i-1]}' ≠ '${b[j-1]}' → dp[${i}][${j}] = max(${dp[i-1][j]}, ${dp[i][j-1]}) = ${dp[i][j]}`,
            detail: "No match, take max of top/left" });
        }
      }
    }
  }

  // Backtrack to find LCS string
  let lcs = "";
  let i = m, j = n;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) { lcs = a[i - 1] + lcs; i--; j--; }
    else if (dp[i - 1][j] > dp[i][j - 1]) i--;
    else j--;
  }

  steps.push({ dp: dp.map(r => [...r]), i: -1, j: -1, match: false,
    explanation: `LCS = "${lcs}" (length ${dp[m][n]})`,
    detail: "Longest Common Subsequence found!" });
  return steps;
}

export interface MCMStep {
  dp: number[][];
  split: number[][];
  i: number;
  j: number;
  explanation: string;
  detail: string;
}

export function mcmSteps(dims: number[]): MCMStep[] {
  const n = dims.length - 1;
  const dp = Array.from({ length: n }, () => Array(n).fill(0));
  const split = Array.from({ length: n }, () => Array(n).fill(0));
  const steps: MCMStep[] = [];

  steps.push({ dp: dp.map(r => [...r]), split: split.map(r => [...r]), i: -1, j: -1,
    explanation: `Matrix dimensions: ${dims.join(" × ")}`,
    detail: `${n} matrices to multiply` });

  for (let len = 2; len <= n; len++) {
    for (let i = 0; i < n - len + 1; i++) {
      const j = i + len - 1;
      dp[i][j] = Infinity;
      for (let k = i; k < j; k++) {
        const cost = dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1];
        if (cost < dp[i][j]) {
          dp[i][j] = cost;
          split[i][j] = k;
        }
      }
      steps.push({ dp: dp.map(r => [...r]), split: split.map(r => [...r]), i, j,
        explanation: `Chain ${i+1}..${j+1}: min cost = ${dp[i][j]}, split at k=${split[i][j]+1}`,
        detail: `${dims[i]}×${dims[split[i][j]+1]}×${dims[j+1]} multiplication` });
    }
  }

  steps.push({ dp: dp.map(r => [...r]), split: split.map(r => [...r]), i: -1, j: -1,
    explanation: `Minimum multiplications = ${dp[0][n-1]}`,
    detail: "Matrix Chain Multiplication complete!" });
  return steps;
}
