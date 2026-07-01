// ─── BFS ───
export interface SearchStep {
  algorithm: string;
  visited: number[];
  frontier: number[];
  current: number;
  parent: Record<number, number>;
  explanation: string;
  detail: string;
}

export function bfsSteps(n: number, edges: [number, number][], start: number, goal: number): SearchStep[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  edges.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u); });
  const steps: SearchStep[] = [];
  const visited = new Set<number>();
  const parent: Record<number, number> = {};
  const queue = [start];
  visited.add(start);
  steps.push({ algorithm: "BFS", visited: [start], frontier: [...queue], current: start, parent: { ...parent }, explanation: `Start BFS from node ${start}`, detail: `Queue: [${start}], Visited: {${start}}` });
  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr === goal) {
      steps.push({ algorithm: "BFS", visited: [...visited], frontier: [...queue], current: curr, parent: { ...parent }, explanation: `Goal ${goal} reached!`, detail: `Path found via BFS` });
      break;
    }
    for (const nb of adj[curr].sort((a, b) => a - b)) {
      if (!visited.has(nb)) {
        visited.add(nb);
        parent[nb] = curr;
        queue.push(nb);
      }
    }
    steps.push({ algorithm: "BFS", visited: [...visited], frontier: [...queue], current: curr, parent: { ...parent }, explanation: `Explore node ${curr}`, detail: `Neighbors: [${adj[curr].join(",")}]. Queue: [${queue.join(",")}]` });
  }
  return steps;
}

// ─── DFS ───
export function dfsSteps(n: number, edges: [number, number][], start: number, goal: number): SearchStep[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  edges.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u); });
  const steps: SearchStep[] = [];
  const visited = new Set<number>();
  const parent: Record<number, number> = {};
  const stack = [start];
  steps.push({ algorithm: "DFS", visited: [], frontier: [...stack], current: start, parent: {}, explanation: `Start DFS from node ${start}`, detail: `Stack: [${start}]` });
  while (stack.length > 0) {
    const curr = stack.pop()!;
    if (visited.has(curr)) continue;
    visited.add(curr);
    if (curr === goal) {
      steps.push({ algorithm: "DFS", visited: [...visited], frontier: [...stack], current: curr, parent: { ...parent }, explanation: `Goal ${goal} reached!`, detail: `Path found via DFS` });
      break;
    }
    for (const nb of adj[curr].sort((a, b) => b - a)) {
      if (!visited.has(nb)) {
        parent[nb] = curr;
        stack.push(nb);
      }
    }
    steps.push({ algorithm: "DFS", visited: [...visited], frontier: [...stack], current: curr, parent: { ...parent }, explanation: `Visit node ${curr}`, detail: `Neighbors: [${adj[curr].join(",")}]. Stack: [${stack.join(",")}]` });
  }
  return steps;
}

// ─── A* Search ───
export interface AStarStep {
  openSet: { node: number; f: number; g: number; h: number }[];
  closedSet: number[];
  current: number;
  gScore: number[];
  fScore: number[];
  parent: Record<number, number>;
  explanation: string;
  detail: string;
}

export function aStarSteps(n: number, edges: { from: number; to: number; cost: number }[], heuristic: number[], start: number, goal: number): AStarStep[] {
  const adj: { to: number; cost: number }[][] = Array.from({ length: n }, () => []);
  edges.forEach(e => { adj[e.from].push({ to: e.to, cost: e.cost }); adj[e.to].push({ to: e.from, cost: e.cost }); });
  const steps: AStarStep[] = [];
  const gScore = Array(n).fill(Infinity);
  const fScore = Array(n).fill(Infinity);
  const parent: Record<number, number> = {};
  const open = new Set([start]);
  const closed = new Set<number>();
  gScore[start] = 0;
  fScore[start] = heuristic[start];
  steps.push({ openSet: [{ node: start, f: fScore[start], g: 0, h: heuristic[start] }], closedSet: [], current: start, gScore: [...gScore], fScore: [...fScore], parent: { ...parent }, explanation: `Initialize A* from node ${start}`, detail: `f(${start}) = g(${start}) + h(${start}) = 0 + ${heuristic[start]} = ${fScore[start]}` });
  while (open.size > 0) {
    let curr = -1, bestF = Infinity;
    for (const node of open) { if (fScore[node] < bestF) { bestF = fScore[node]; curr = node; } }
    if (curr === goal) {
      steps.push({ openSet: [...open].map(nd => ({ node: nd, f: fScore[nd], g: gScore[nd], h: heuristic[nd] })), closedSet: [...closed], current: curr, gScore: [...gScore], fScore: [...fScore], parent: { ...parent }, explanation: `Goal ${goal} reached! Cost: ${gScore[goal]}`, detail: `Optimal path found` });
      break;
    }
    open.delete(curr);
    closed.add(curr);
    for (const { to, cost } of adj[curr]) {
      if (closed.has(to)) continue;
      const tentG = gScore[curr] + cost;
      if (tentG < gScore[to]) {
        parent[to] = curr;
        gScore[to] = tentG;
        fScore[to] = tentG + heuristic[to];
        open.add(to);
      }
    }
    steps.push({ openSet: [...open].map(nd => ({ node: nd, f: fScore[nd], g: gScore[nd], h: heuristic[nd] })), closedSet: [...closed], current: curr, gScore: [...gScore], fScore: [...fScore], parent: { ...parent }, explanation: `Expand node ${curr} (f=${fScore[curr]})`, detail: `g=${gScore[curr]}, h=${heuristic[curr]}. Open: {${[...open].join(",")}}` });
  }
  return steps;
}

// ─── Minimax with Alpha-Beta ───
export interface MinimaxStep {
  node: string;
  depth: number;
  isMax: boolean;
  alpha: number;
  beta: number;
  value: number | null;
  pruned: boolean;
  explanation: string;
  detail: string;
}

export function minimaxSteps(tree: number[]): MinimaxStep[] {
  const steps: MinimaxStep[] = [];
  function minimax(idx: number, depth: number, isMax: boolean, alpha: number, beta: number, path: string): number {
    if (idx >= tree.length) return isMax ? -Infinity : Infinity;
    const left = idx * 2 + 1;
    const right = idx * 2 + 2;
    if (left >= tree.length) {
      steps.push({ node: path, depth, isMax, alpha, beta, value: tree[idx], pruned: false, explanation: `Leaf node: value = ${tree[idx]}`, detail: `Terminal node at depth ${depth}` });
      return tree[idx];
    }
    let best = isMax ? -Infinity : Infinity;
    // Left child
    const leftVal = minimax(left, depth + 1, !isMax, alpha, beta, path + "L");
    best = isMax ? Math.max(best, leftVal) : Math.min(best, leftVal);
    if (isMax) alpha = Math.max(alpha, best); else beta = Math.min(beta, best);
    if (beta <= alpha) {
      steps.push({ node: path, depth, isMax, alpha, beta, value: best, pruned: true, explanation: `Prune! α=${alpha} ≥ β=${beta}`, detail: `${isMax ? "MAX" : "MIN"} node, right subtree pruned` });
      return best;
    }
    // Right child
    const rightVal = minimax(right, depth + 1, !isMax, alpha, beta, path + "R");
    best = isMax ? Math.max(best, rightVal) : Math.min(best, rightVal);
    steps.push({ node: path || "root", depth, isMax, alpha, beta, value: best, pruned: false, explanation: `${isMax ? "MAX" : "MIN"} node selects ${best}`, detail: `Left=${leftVal}, Right=${rightVal}, Best=${best}` });
    return best;
  }
  minimax(0, 0, true, -Infinity, Infinity, "");
  return steps;
}

// ─── K-NN ───
export interface KNNStep {
  testPoint: number[];
  trainingPoints: { point: number[]; label: string; distance?: number }[];
  k: number;
  currentIndex: number;
  distances: { point: number[]; label: string; distance: number }[];
  prediction: string;
  explanation: string;
  detail: string;
}

export function knnSteps(training: { point: number[]; label: string }[], testPoint: number[], k: number): KNNStep[] {
  const steps: KNNStep[] = [];
  const distances: { point: number[]; label: string; distance: number }[] = [];
  steps.push({ testPoint, trainingPoints: training, k, currentIndex: -1, distances: [], prediction: "", explanation: `Classify point (${testPoint.join(",")}) with K=${k}`, detail: `${training.length} training samples` });
  for (let i = 0; i < training.length; i++) {
    const d = Math.sqrt(training[i].point.reduce((s, v, j) => s + (v - testPoint[j]) ** 2, 0));
    distances.push({ ...training[i], distance: Math.round(d * 100) / 100 });
    steps.push({ testPoint, trainingPoints: training, k, currentIndex: i, distances: [...distances], prediction: "", explanation: `Distance to point ${i + 1} (${training[i].point.join(",")})`, detail: `d = √(${training[i].point.map((v, j) => `(${v}-${testPoint[j]})²`).join("+")}) = ${(Math.round(d * 100) / 100)}` });
  }
  distances.sort((a, b) => a.distance - b.distance);
  const kNearest = distances.slice(0, k);
  steps.push({ testPoint, trainingPoints: training, k, currentIndex: -1, distances: [...distances], prediction: "", explanation: `Sort by distance, pick K=${k} nearest`, detail: `Nearest: ${kNearest.map(d => `(${d.point.join(",")})=${d.label}`).join(", ")}` });
  const votes: Record<string, number> = {};
  kNearest.forEach(d => { votes[d.label] = (votes[d.label] || 0) + 1; });
  const prediction = Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0];
  steps.push({ testPoint, trainingPoints: training, k, currentIndex: -1, distances: [...distances], prediction, explanation: `Majority vote: "${prediction}"`, detail: `Votes: ${Object.entries(votes).map(([l, c]) => `${l}:${c}`).join(", ")}` });
  return steps;
}

// ─── Naive Bayes ───
export interface NaiveBayesStep {
  phase: string;
  classPriors: Record<string, number>;
  likelihoods: Record<string, Record<string, number>>;
  posteriors: Record<string, number>;
  prediction: string;
  explanation: string;
  detail: string;
}

export function naiveBayesSteps(
  data: { features: string[]; label: string }[],
  testFeatures: string[]
): NaiveBayesStep[] {
  const steps: NaiveBayesStep[] = [];
  const classes = [...new Set(data.map(d => d.label))];
  const total = data.length;
  // Priors
  const priors: Record<string, number> = {};
  classes.forEach(c => { priors[c] = data.filter(d => d.label === c).length / total; });
  steps.push({ phase: "Prior", classPriors: { ...priors }, likelihoods: {}, posteriors: {}, prediction: "", explanation: "Calculate class priors P(C)", detail: classes.map(c => `P(${c}) = ${data.filter(d => d.label === c).length}/${total} = ${priors[c].toFixed(3)}`).join(", ") });
  // Likelihoods
  const likelihoods: Record<string, Record<string, number>> = {};
  for (const c of classes) {
    likelihoods[c] = {};
    const classData = data.filter(d => d.label === c);
    for (let fi = 0; fi < testFeatures.length; fi++) {
      const feat = testFeatures[fi];
      const count = classData.filter(d => d.features[fi] === feat).length;
      likelihoods[c][`f${fi}=${feat}`] = (count + 1) / (classData.length + 2); // Laplace
    }
    steps.push({ phase: "Likelihood", classPriors: { ...priors }, likelihoods: JSON.parse(JSON.stringify(likelihoods)), posteriors: {}, prediction: "", explanation: `P(features|${c}) with Laplace smoothing`, detail: Object.entries(likelihoods[c]).map(([k, v]) => `P(${k}|${c})=${v.toFixed(3)}`).join(", ") });
  }
  // Posteriors
  const posteriors: Record<string, number> = {};
  for (const c of classes) {
    posteriors[c] = priors[c] * Object.values(likelihoods[c]).reduce((p, v) => p * v, 1);
  }
  steps.push({ phase: "Posterior", classPriors: { ...priors }, likelihoods: JSON.parse(JSON.stringify(likelihoods)), posteriors: { ...posteriors }, prediction: "", explanation: "Calculate posteriors P(C|features)", detail: classes.map(c => `P(${c}|X) ∝ ${posteriors[c].toFixed(6)}`).join(", ") });
  const prediction = Object.entries(posteriors).sort((a, b) => b[1] - a[1])[0][0];
  steps.push({ phase: "Decision", classPriors: { ...priors }, likelihoods: JSON.parse(JSON.stringify(likelihoods)), posteriors: { ...posteriors }, prediction, explanation: `Prediction: "${prediction}"`, detail: `Highest posterior probability` });
  return steps;
}

// ─── Neural Network Forward Pass ───
export interface NeuralStep {
  layer: number;
  neuron: number;
  inputs: number[];
  weights: number[];
  sum: number;
  activation: number;
  explanation: string;
  detail: string;
}

function sigmoid(x: number): number { return 1 / (1 + Math.exp(-x)); }

export function neuralForwardSteps(inputs: number[], hiddenWeights: number[][], outputWeights: number[][]): NeuralStep[] {
  const steps: NeuralStep[] = [];
  // Hidden layer
  const hiddenOutputs: number[] = [];
  for (let j = 0; j < hiddenWeights.length; j++) {
    const w = hiddenWeights[j];
    const sum = inputs.reduce((s, x, i) => s + x * w[i], 0) + (w[inputs.length] || 0); // bias
    const act = sigmoid(sum);
    hiddenOutputs.push(Math.round(act * 10000) / 10000);
    steps.push({ layer: 1, neuron: j, inputs, weights: w, sum: Math.round(sum * 10000) / 10000, activation: Math.round(act * 10000) / 10000, explanation: `Hidden neuron ${j + 1}: σ(${sum.toFixed(4)}) = ${act.toFixed(4)}`, detail: `sum = ${inputs.map((x, i) => `${x}×${w[i]}`).join(" + ")}${w[inputs.length] !== undefined ? ` + ${w[inputs.length]}(bias)` : ""} = ${sum.toFixed(4)}` });
  }
  // Output layer
  for (let j = 0; j < outputWeights.length; j++) {
    const w = outputWeights[j];
    const sum = hiddenOutputs.reduce((s, x, i) => s + x * w[i], 0) + (w[hiddenOutputs.length] || 0);
    const act = sigmoid(sum);
    steps.push({ layer: 2, neuron: j, inputs: hiddenOutputs, weights: w, sum: Math.round(sum * 10000) / 10000, activation: Math.round(act * 10000) / 10000, explanation: `Output neuron ${j + 1}: σ(${sum.toFixed(4)}) = ${act.toFixed(4)}`, detail: `sum = ${hiddenOutputs.map((x, i) => `${x.toFixed(4)}×${w[i]}`).join(" + ")} = ${sum.toFixed(4)}` });
  }
  return steps;
}

// ─── Q-Learning ───
export interface QLearningStep {
  episode: number;
  state: number;
  action: number;
  reward: number;
  nextState: number;
  qTable: number[][];
  oldQ: number;
  newQ: number;
  explanation: string;
  detail: string;
}

export function qLearningSteps(
  states: number, actions: number, transitions: { state: number; action: number; nextState: number; reward: number }[],
  alpha: number, gamma: number, episodes: number
): QLearningStep[] {
  const steps: QLearningStep[] = [];
  const Q = Array.from({ length: states }, () => Array(actions).fill(0));
  for (let ep = 0; ep < Math.min(episodes, 5); ep++) {
    for (const t of transitions) {
      const oldQ = Q[t.state][t.action];
      const maxNextQ = Math.max(...Q[t.nextState]);
      const newQ = oldQ + alpha * (t.reward + gamma * maxNextQ - oldQ);
      Q[t.state][t.action] = Math.round(newQ * 1000) / 1000;
      steps.push({
        episode: ep + 1, state: t.state, action: t.action, reward: t.reward, nextState: t.nextState,
        qTable: Q.map(r => [...r]), oldQ: Math.round(oldQ * 1000) / 1000, newQ: Math.round(newQ * 1000) / 1000,
        explanation: `Ep${ep + 1}: S${t.state}→A${t.action}→S${t.nextState} (R=${t.reward})`,
        detail: `Q(${t.state},${t.action}): ${oldQ.toFixed(3)} → ${newQ.toFixed(3)} = ${oldQ.toFixed(3)} + ${alpha}(${t.reward} + ${gamma}×${maxNextQ.toFixed(3)} - ${oldQ.toFixed(3)})`,
      });
    }
  }
  return steps;
}
