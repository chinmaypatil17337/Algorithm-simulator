// Deadlock / Banker's Algorithm Logic

export interface BankerInput {
  processes: number;
  resources: number;
  available: number[];
  allocation: number[][];
  max: number[][];
}

export interface BankerResult {
  need: number[][];
  safe: boolean;
  safeSequence: string[];
  steps: BankerStep[];
}

export interface BankerStep {
  process: string;
  work: number[];
  need: number[];
  allocation: number[];
  canFinish: boolean;
  workAfter: number[];
}

export function bankersAlgorithm(input: BankerInput): BankerResult {
  const { processes, resources, available, allocation, max } = input;

  // Calculate need matrix
  const need: number[][] = [];
  for (let i = 0; i < processes; i++) {
    need.push([]);
    for (let j = 0; j < resources; j++) {
      need[i].push(max[i][j] - allocation[i][j]);
    }
  }

  // Safety algorithm
  const work = [...available];
  const finish = Array(processes).fill(false);
  const safeSequence: string[] = [];
  const steps: BankerStep[] = [];

  let found = true;
  while (found) {
    found = false;
    for (let i = 0; i < processes; i++) {
      if (finish[i]) continue;

      const canFinish = need[i].every((n, j) => n <= work[j]);
      const step: BankerStep = {
        process: `P${i}`,
        work: [...work],
        need: [...need[i]],
        allocation: [...allocation[i]],
        canFinish,
        workAfter: canFinish ? work.map((w, j) => w + allocation[i][j]) : [...work],
      };
      steps.push(step);

      if (canFinish) {
        for (let j = 0; j < resources; j++) {
          work[j] += allocation[i][j];
        }
        finish[i] = true;
        safeSequence.push(`P${i}`);
        found = true;
        break; // Restart search
      }
    }
  }

  const safe = finish.every(Boolean);
  return { need, safe, safeSequence, steps };
}

export interface DeadlockDetectionResult {
  deadlocked: string[];
  notDeadlocked: string[];
  isDeadlocked: boolean;
}

export function detectDeadlock(input: BankerInput): DeadlockDetectionResult {
  const { processes, resources, available, allocation, max } = input;

  const need: number[][] = [];
  for (let i = 0; i < processes; i++) {
    need.push(max[i].map((m, j) => m - allocation[i][j]));
  }

  const work = [...available];
  const finish = Array(processes).fill(false);

  // Mark processes with zero allocation as finished
  for (let i = 0; i < processes; i++) {
    if (allocation[i].every((a) => a === 0)) {
      finish[i] = true;
    }
  }

  let found = true;
  while (found) {
    found = false;
    for (let i = 0; i < processes; i++) {
      if (finish[i]) continue;
      if (need[i].every((n, j) => n <= work[j])) {
        for (let j = 0; j < resources; j++) work[j] += allocation[i][j];
        finish[i] = true;
        found = true;
      }
    }
  }

  const deadlocked: string[] = [];
  const notDeadlocked: string[] = [];
  for (let i = 0; i < processes; i++) {
    if (finish[i]) notDeadlocked.push(`P${i}`);
    else deadlocked.push(`P${i}`);
  }

  return { deadlocked, notDeadlocked, isDeadlocked: deadlocked.length > 0 };
}
