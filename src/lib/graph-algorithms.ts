// Graph Algorithm Step-by-Step Logic

export interface Edge { from: number; to: number; weight: number; }

export interface DijkstraStep {
  dist: number[];
  visited: boolean[];
  current: number;
  explanation: string;
  detail: string;
  parent: number[];
}

export function dijkstraSteps(n: number, edges: Edge[], source: number): DijkstraStep[] {
  const adj: { to: number; w: number }[][] = Array.from({ length: n }, () => []);
  edges.forEach(e => { adj[e.from].push({ to: e.to, w: e.weight }); adj[e.to].push({ to: e.from, w: e.weight }); });

  const dist = Array(n).fill(Infinity);
  const visited = Array(n).fill(false);
  const parent = Array(n).fill(-1);
  dist[source] = 0;
  const steps: DijkstraStep[] = [];

  steps.push({ dist: [...dist], visited: [...visited], current: -1, parent: [...parent],
    explanation: `Initialize: source = ${source}, all distances = ∞ except source = 0`,
    detail: `dist = [${dist.map(d => d === Infinity ? "∞" : d).join(", ")}]` });

  for (let i = 0; i < n; i++) {
    let u = -1;
    for (let v = 0; v < n; v++) {
      if (!visited[v] && (u === -1 || dist[v] < dist[u])) u = v;
    }
    if (u === -1 || dist[u] === Infinity) break;
    visited[u] = true;

    steps.push({ dist: [...dist], visited: [...visited], current: u, parent: [...parent],
      explanation: `Visit node ${u} (distance = ${dist[u]})`,
      detail: `Smallest unvisited distance. Mark node ${u} as visited.` });

    for (const { to, w } of adj[u]) {
      if (!visited[to] && dist[u] + w < dist[to]) {
        dist[to] = dist[u] + w;
        parent[to] = u;
        steps.push({ dist: [...dist], visited: [...visited], current: u, parent: [...parent],
          explanation: `Relax edge ${u}→${to}: ${dist[u]} + ${w} = ${dist[to]}`,
          detail: `dist[${to}] updated from ${dist[to] === dist[u] + w ? "∞" : "prev"} to ${dist[to]}` });
      }
    }
  }

  steps.push({ dist: [...dist], visited: [...visited], current: -1, parent: [...parent],
    explanation: "Dijkstra complete!",
    detail: `Shortest distances: [${dist.map(d => d === Infinity ? "∞" : d).join(", ")}]` });
  return steps;
}

export interface PrimStep {
  inMST: boolean[];
  key: number[];
  parent: number[];
  current: number;
  mstEdges: { from: number; to: number; weight: number }[];
  totalWeight: number;
  explanation: string;
  detail: string;
}

export function primSteps(n: number, edges: Edge[]): PrimStep[] {
  const adj: { to: number; w: number }[][] = Array.from({ length: n }, () => []);
  edges.forEach(e => { adj[e.from].push({ to: e.to, w: e.weight }); adj[e.to].push({ to: e.from, w: e.weight }); });

  const inMST = Array(n).fill(false);
  const key = Array(n).fill(Infinity);
  const parent = Array(n).fill(-1);
  key[0] = 0;
  const mstEdges: Edge[] = [];
  const steps: PrimStep[] = [];
  let total = 0;

  steps.push({ inMST: [...inMST], key: [...key], parent: [...parent], current: -1, mstEdges: [], totalWeight: 0,
    explanation: "Initialize: start from node 0, all keys = ∞",
    detail: `key = [${key.map(k => k === Infinity ? "∞" : k).join(", ")}]` });

  for (let i = 0; i < n; i++) {
    let u = -1;
    for (let v = 0; v < n; v++) {
      if (!inMST[v] && (u === -1 || key[v] < key[u])) u = v;
    }
    if (u === -1 || key[u] === Infinity) break;
    inMST[u] = true;
    if (parent[u] !== -1) {
      mstEdges.push({ from: parent[u], to: u, weight: key[u] });
      total += key[u];
    }

    steps.push({ inMST: [...inMST], key: [...key], parent: [...parent], current: u,
      mstEdges: [...mstEdges], totalWeight: total,
      explanation: `Add node ${u} to MST${parent[u] !== -1 ? ` via edge ${parent[u]}→${u} (w=${key[u]})` : " (start)"}`,
      detail: `MST weight so far: ${total}` });

    for (const { to, w } of adj[u]) {
      if (!inMST[to] && w < key[to]) {
        key[to] = w;
        parent[to] = u;
      }
    }
  }

  steps.push({ inMST: [...inMST], key: [...key], parent: [...parent], current: -1,
    mstEdges: [...mstEdges], totalWeight: total,
    explanation: `Prim's MST complete! Total weight = ${total}`,
    detail: `Edges: ${mstEdges.map(e => `${e.from}-${e.to}(${e.weight})`).join(", ")}` });
  return steps;
}

export interface KruskalStep {
  edges: (Edge & { accepted: boolean | null })[];
  currentEdge: number;
  mstEdges: Edge[];
  totalWeight: number;
  components: number[];
  explanation: string;
  detail: string;
}

export function kruskalSteps(n: number, edges: Edge[]): KruskalStep[] {
  const sorted = [...edges].sort((a, b) => a.weight - b.weight).map(e => ({ ...e, accepted: null as boolean | null }));
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = Array(n).fill(0);
  const steps: KruskalStep[] = [];
  const mstEdges: Edge[] = [];
  let total = 0;

  function find(x: number): number { return parent[x] === x ? x : (parent[x] = find(parent[x])); }
  function union(a: number, b: number) {
    const ra = find(a), rb = find(b);
    if (ra === rb) return false;
    if (rank[ra] < rank[rb]) parent[ra] = rb;
    else if (rank[ra] > rank[rb]) parent[rb] = ra;
    else { parent[rb] = ra; rank[ra]++; }
    return true;
  }

  steps.push({ edges: sorted.map(e => ({ ...e })), currentEdge: -1, mstEdges: [], totalWeight: 0,
    components: parent.map((_, i) => find(i)),
    explanation: "Edges sorted by weight (ascending)",
    detail: sorted.map(e => `${e.from}-${e.to}(${e.weight})`).join(", ") });

  for (let i = 0; i < sorted.length && mstEdges.length < n - 1; i++) {
    const e = sorted[i];
    if (union(e.from, e.to)) {
      e.accepted = true;
      mstEdges.push({ from: e.from, to: e.to, weight: e.weight });
      total += e.weight;
      steps.push({ edges: sorted.map(x => ({ ...x })), currentEdge: i, mstEdges: [...mstEdges], totalWeight: total,
        components: Array.from({ length: n }, (_, i) => find(i)),
        explanation: `Accept edge ${e.from}-${e.to} (w=${e.weight}) — no cycle`,
        detail: `MST edges: ${mstEdges.length}/${n - 1}. Total weight: ${total}` });
    } else {
      e.accepted = false;
      steps.push({ edges: sorted.map(x => ({ ...x })), currentEdge: i, mstEdges: [...mstEdges], totalWeight: total,
        components: Array.from({ length: n }, (_, i) => find(i)),
        explanation: `Reject edge ${e.from}-${e.to} (w=${e.weight}) — creates cycle`,
        detail: `Nodes ${e.from} and ${e.to} already connected` });
    }
  }

  steps.push({ edges: sorted.map(x => ({ ...x })), currentEdge: -1, mstEdges: [...mstEdges], totalWeight: total,
    components: Array.from({ length: n }, (_, i) => find(i)),
    explanation: `Kruskal's MST complete! Total weight = ${total}`,
    detail: `Edges: ${mstEdges.map(e => `${e.from}-${e.to}(${e.weight})`).join(", ")}` });
  return steps;
}

export interface FloydStep {
  dist: number[][];
  k: number;
  i: number;
  j: number;
  explanation: string;
  detail: string;
  updated: boolean;
}

export function floydWarshallSteps(n: number, edges: Edge[]): FloydStep[] {
  const INF = 99999;
  const dist: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 0 : INF));
  edges.forEach(e => { dist[e.from][e.to] = e.weight; });

  const steps: FloydStep[] = [];
  steps.push({ dist: dist.map(r => [...r]), k: -1, i: -1, j: -1, explanation: "Initial distance matrix", detail: "Direct edge weights filled in", updated: false });

  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
          steps.push({ dist: dist.map(r => [...r]), k, i, j, updated: true,
            explanation: `k=${k}: dist[${i}][${j}] updated to ${dist[i][j]}`,
            detail: `dist[${i}][${k}] + dist[${k}][${j}] = ${dist[i][k]} + ${dist[k][j]} = ${dist[i][j]} < old` });
        }
      }
    }
    steps.push({ dist: dist.map(r => [...r]), k, i: -1, j: -1, updated: false,
      explanation: `Intermediate node k=${k} complete`,
      detail: `All paths through node ${k} checked` });
  }

  steps.push({ dist: dist.map(r => [...r]), k: -1, i: -1, j: -1, updated: false,
    explanation: "Floyd-Warshall complete!",
    detail: "All-pairs shortest paths computed" });
  return steps;
}

export interface BellmanStep {
  dist: number[];
  iteration: number;
  edge: Edge | null;
  explanation: string;
  detail: string;
  updated: boolean;
}

export function bellmanFordSteps(n: number, edges: Edge[], source: number): BellmanStep[] {
  const INF = 99999;
  const dist = Array(n).fill(INF);
  dist[source] = 0;
  const steps: BellmanStep[] = [];

  steps.push({ dist: [...dist], iteration: 0, edge: null, explanation: `Initialize: source=${source}, dist[${source}]=0, rest=∞`,
    detail: `dist = [${dist.map(d => d >= INF ? "∞" : d).join(", ")}]`, updated: false });

  for (let iter = 1; iter < n; iter++) {
    let anyUpdate = false;
    for (const e of edges) {
      if (dist[e.from] < INF && dist[e.from] + e.weight < dist[e.to]) {
        dist[e.to] = dist[e.from] + e.weight;
        anyUpdate = true;
        steps.push({ dist: [...dist], iteration: iter, edge: e, updated: true,
          explanation: `Iter ${iter}: Relax ${e.from}→${e.to} (w=${e.weight}), dist[${e.to}]=${dist[e.to]}`,
          detail: `dist[${e.from}] + ${e.weight} = ${dist[e.to]}` });
      }
    }
    if (!anyUpdate) {
      steps.push({ dist: [...dist], iteration: iter, edge: null, updated: false,
        explanation: `Iteration ${iter}: No updates — converged early`,
        detail: "Algorithm can terminate" });
      break;
    }
  }

  // Negative cycle check
  for (const e of edges) {
    if (dist[e.from] < INF && dist[e.from] + e.weight < dist[e.to]) {
      steps.push({ dist: [...dist], iteration: n, edge: e, updated: true,
        explanation: "Negative weight cycle detected!",
        detail: `Edge ${e.from}→${e.to} can still be relaxed` });
      return steps;
    }
  }

  steps.push({ dist: [...dist], iteration: -1, edge: null, updated: false,
    explanation: "Bellman-Ford complete! No negative cycles.",
    detail: `Shortest distances: [${dist.map(d => d >= INF ? "∞" : d).join(", ")}]` });
  return steps;
}
