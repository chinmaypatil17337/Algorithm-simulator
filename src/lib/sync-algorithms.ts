// Process Synchronization Logic

export type PhilosopherState = "thinking" | "hungry" | "eating";
export type ProducerConsumerRole = "producer" | "consumer";

export interface SyncStep {
  time: number;
  description: string;
  states: Record<string, string>;
  buffer?: number[];
  bufferMax?: number;
  semaphores?: Record<string, number>;
  criticalSection?: string | null;
  waitingQueue?: string[];
}

// Producer-Consumer simulation
export function simulateProducerConsumer(
  bufferSize: number,
  producers: number,
  consumers: number,
  steps: number
): SyncStep[] {
  const result: SyncStep[] = [];
  const buffer: number[] = [];
  let itemCount = 0;
  const empty = bufferSize;
  let semEmpty = empty;
  let semFull = 0;
  let mutex = 1;

  const entities: { name: string; role: ProducerConsumerRole }[] = [];
  for (let i = 0; i < producers; i++) entities.push({ name: `Prod${i + 1}`, role: "producer" });
  for (let i = 0; i < consumers; i++) entities.push({ name: `Cons${i + 1}`, role: "consumer" });

  const states: Record<string, string> = {};
  entities.forEach((e) => { states[e.name] = "idle"; });
  const waitingQueue: string[] = [];

  result.push({
    time: 0,
    description: "Initial state",
    states: { ...states },
    buffer: [...buffer],
    bufferMax: bufferSize,
    semaphores: { empty: semEmpty, full: semFull, mutex },
    criticalSection: null,
    waitingQueue: [...waitingQueue],
  });

  for (let t = 1; t <= steps; t++) {
    const entity = entities[t % entities.length];

    if (entity.role === "producer") {
      if (semEmpty > 0 && mutex > 0) {
        semEmpty--;
        mutex = 0;
        states[entity.name] = "producing";
        itemCount++;
        buffer.push(itemCount);
        mutex = 1;
        semFull++;
        states[entity.name] = "produced";
        result.push({
          time: t,
          description: `${entity.name} produced item ${itemCount} into buffer`,
          states: { ...states },
          buffer: [...buffer],
          bufferMax: bufferSize,
          semaphores: { empty: semEmpty, full: semFull, mutex },
          criticalSection: entity.name,
          waitingQueue: waitingQueue.filter((w) => w !== entity.name),
        });
      } else {
        states[entity.name] = "waiting";
        if (!waitingQueue.includes(entity.name)) waitingQueue.push(entity.name);
        result.push({
          time: t,
          description: `${entity.name} waiting — buffer full`,
          states: { ...states },
          buffer: [...buffer],
          bufferMax: bufferSize,
          semaphores: { empty: semEmpty, full: semFull, mutex },
          criticalSection: null,
          waitingQueue: [...waitingQueue],
        });
      }
    } else {
      if (semFull > 0 && mutex > 0) {
        semFull--;
        mutex = 0;
        states[entity.name] = "consuming";
        const item = buffer.shift();
        mutex = 1;
        semEmpty++;
        states[entity.name] = "consumed";
        // Release waiting producers
        const released = waitingQueue.shift();
        if (released) states[released] = "idle";
        result.push({
          time: t,
          description: `${entity.name} consumed item ${item} from buffer`,
          states: { ...states },
          buffer: [...buffer],
          bufferMax: bufferSize,
          semaphores: { empty: semEmpty, full: semFull, mutex },
          criticalSection: entity.name,
          waitingQueue: [...waitingQueue],
        });
      } else {
        states[entity.name] = "waiting";
        if (!waitingQueue.includes(entity.name)) waitingQueue.push(entity.name);
        result.push({
          time: t,
          description: `${entity.name} waiting — buffer empty`,
          states: { ...states },
          buffer: [...buffer],
          bufferMax: bufferSize,
          semaphores: { empty: semEmpty, full: semFull, mutex },
          criticalSection: null,
          waitingQueue: [...waitingQueue],
        });
      }
    }

    // Reset states for next step
    entities.forEach((e) => {
      if (states[e.name] === "produced" || states[e.name] === "consumed") {
        states[e.name] = "idle";
      }
    });
  }

  return result;
}

// Dining Philosophers simulation
export function simulateDiningPhilosophers(
  count: number,
  steps: number
): SyncStep[] {
  const result: SyncStep[] = [];
  const philStates: PhilosopherState[] = Array(count).fill("thinking");
  const forks: (number | null)[] = Array(count).fill(null); // null = free, number = held by philosopher

  const getStates = () => {
    const s: Record<string, string> = {};
    for (let i = 0; i < count; i++) s[`Phil${i + 1}`] = philStates[i];
    return s;
  };

  const getSemaphores = () => {
    const s: Record<string, number> = {};
    for (let i = 0; i < count; i++) s[`Fork${i + 1}`] = forks[i] === null ? 1 : 0;
    return s;
  };

  result.push({
    time: 0,
    description: "All philosophers thinking, all forks available",
    states: getStates(),
    semaphores: getSemaphores(),
    criticalSection: null,
    waitingQueue: [],
  });

  for (let t = 1; t <= steps; t++) {
    const phil = t % count;
    const leftFork = phil;
    const rightFork = (phil + 1) % count;

    if (philStates[phil] === "thinking") {
      // Try to pick up forks
      philStates[phil] = "hungry";
      if (forks[leftFork] === null && forks[rightFork] === null) {
        forks[leftFork] = phil;
        forks[rightFork] = phil;
        philStates[phil] = "eating";
        result.push({
          time: t,
          description: `Phil${phil + 1} picks up Fork${leftFork + 1} & Fork${rightFork + 1}, starts eating`,
          states: getStates(),
          semaphores: getSemaphores(),
          criticalSection: `Phil${phil + 1}`,
          waitingQueue: philStates
            .map((s, i) => s === "hungry" ? `Phil${i + 1}` : null)
            .filter((x): x is string => x !== null && x !== `Phil${phil + 1}`),
        });
      } else {
        result.push({
          time: t,
          description: `Phil${phil + 1} is hungry but forks not available — waiting`,
          states: getStates(),
          semaphores: getSemaphores(),
          criticalSection: null,
          waitingQueue: philStates
            .map((s, i) => s === "hungry" ? `Phil${i + 1}` : null)
            .filter((x): x is string => x !== null),
        });
      }
    } else if (philStates[phil] === "eating") {
      // Put down forks
      forks[leftFork] = null;
      forks[rightFork] = null;
      philStates[phil] = "thinking";
      result.push({
        time: t,
        description: `Phil${phil + 1} finishes eating, puts down Fork${leftFork + 1} & Fork${rightFork + 1}`,
        states: getStates(),
        semaphores: getSemaphores(),
        criticalSection: null,
        waitingQueue: philStates
          .map((s, i) => s === "hungry" ? `Phil${i + 1}` : null)
          .filter((x): x is string => x !== null),
      });
    } else {
      // hungry - retry
      if (forks[leftFork] === null && forks[rightFork] === null) {
        forks[leftFork] = phil;
        forks[rightFork] = phil;
        philStates[phil] = "eating";
        result.push({
          time: t,
          description: `Phil${phil + 1} acquires Fork${leftFork + 1} & Fork${rightFork + 1}, starts eating`,
          states: getStates(),
          semaphores: getSemaphores(),
          criticalSection: `Phil${phil + 1}`,
          waitingQueue: philStates
            .map((s, i) => s === "hungry" ? `Phil${i + 1}` : null)
            .filter((x): x is string => x !== null && x !== `Phil${phil + 1}`),
        });
      } else {
        result.push({
          time: t,
          description: `Phil${phil + 1} still waiting for forks`,
          states: getStates(),
          semaphores: getSemaphores(),
          criticalSection: null,
          waitingQueue: philStates
            .map((s, i) => s === "hungry" ? `Phil${i + 1}` : null)
            .filter((x): x is string => x !== null),
        });
      }
    }
  }

  return result;
}

// Readers-Writers simulation
export function simulateReadersWriters(
  readers: number,
  writers: number,
  steps: number
): SyncStep[] {
  const result: SyncStep[] = [];
  const entities: { name: string; role: "reader" | "writer" }[] = [];
  for (let i = 0; i < readers; i++) entities.push({ name: `R${i + 1}`, role: "reader" });
  for (let i = 0; i < writers; i++) entities.push({ name: `W${i + 1}`, role: "writer" });

  const states: Record<string, string> = {};
  entities.forEach((e) => { states[e.name] = "idle"; });

  let readCount = 0;
  let writing = false;
  const waitingQueue: string[] = [];

  result.push({
    time: 0,
    description: "Initial state — resource free",
    states: { ...states },
    semaphores: { readCount: 0, wrt: 1, mutex: 1 },
    criticalSection: null,
    waitingQueue: [],
  });

  for (let t = 1; t <= steps; t++) {
    const entity = entities[t % entities.length];

    if (entity.role === "reader") {
      if (states[entity.name] === "reading") {
        readCount--;
        states[entity.name] = "idle";
        if (readCount === 0) writing = false; // Allow writers
        result.push({
          time: t,
          description: `${entity.name} finishes reading`,
          states: { ...states },
          semaphores: { readCount, wrt: writing ? 0 : 1, mutex: 1 },
          criticalSection: readCount > 0 ? "readers" : null,
          waitingQueue: [...waitingQueue],
        });
      } else if (!writing) {
        readCount++;
        states[entity.name] = "reading";
        result.push({
          time: t,
          description: `${entity.name} starts reading (${readCount} active readers)`,
          states: { ...states },
          semaphores: { readCount, wrt: 0, mutex: 1 },
          criticalSection: "readers",
          waitingQueue: [...waitingQueue],
        });
      } else {
        states[entity.name] = "waiting";
        if (!waitingQueue.includes(entity.name)) waitingQueue.push(entity.name);
        result.push({
          time: t,
          description: `${entity.name} waiting — writer active`,
          states: { ...states },
          semaphores: { readCount, wrt: 0, mutex: 1 },
          criticalSection: "writer",
          waitingQueue: [...waitingQueue],
        });
      }
    } else {
      if (states[entity.name] === "writing") {
        writing = false;
        states[entity.name] = "idle";
        // Release waiting
        const released = waitingQueue.shift();
        if (released) states[released] = "idle";
        result.push({
          time: t,
          description: `${entity.name} finishes writing`,
          states: { ...states },
          semaphores: { readCount, wrt: 1, mutex: 1 },
          criticalSection: null,
          waitingQueue: [...waitingQueue],
        });
      } else if (!writing && readCount === 0) {
        writing = true;
        states[entity.name] = "writing";
        result.push({
          time: t,
          description: `${entity.name} starts writing (exclusive access)`,
          states: { ...states },
          semaphores: { readCount, wrt: 0, mutex: 1 },
          criticalSection: entity.name,
          waitingQueue: [...waitingQueue],
        });
      } else {
        states[entity.name] = "waiting";
        if (!waitingQueue.includes(entity.name)) waitingQueue.push(entity.name);
        result.push({
          time: t,
          description: `${entity.name} waiting — resource busy`,
          states: { ...states },
          semaphores: { readCount, wrt: 0, mutex: 1 },
          criticalSection: writing ? "writer" : "readers",
          waitingQueue: [...waitingQueue],
        });
      }
    }
  }

  return result;
}
