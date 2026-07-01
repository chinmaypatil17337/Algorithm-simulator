// Page Replacement Algorithm Logic

export interface PageStep {
  page: number;
  frames: (number | null)[];
  fault: boolean;
  replaced: number | null;
}

export interface PageResult {
  steps: PageStep[];
  totalFaults: number;
  totalHits: number;
  faultRate: number;
}

export function fifo(pages: number[], frameCount: number): PageResult {
  const frames: (number | null)[] = Array(frameCount).fill(null);
  const steps: PageStep[] = [];
  let pointer = 0;
  let faults = 0;

  for (const page of pages) {
    if (frames.includes(page)) {
      steps.push({ page, frames: [...frames], fault: false, replaced: null });
    } else {
      const replaced = frames[pointer];
      frames[pointer] = page;
      pointer = (pointer + 1) % frameCount;
      faults++;
      steps.push({ page, frames: [...frames], fault: true, replaced });
    }
  }

  return { steps, totalFaults: faults, totalHits: pages.length - faults, faultRate: faults / pages.length };
}

export function lru(pages: number[], frameCount: number): PageResult {
  const frames: (number | null)[] = Array(frameCount).fill(null);
  const steps: PageStep[] = [];
  const usage: number[] = [];
  let faults = 0;

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    if (frames.includes(page)) {
      usage.splice(usage.indexOf(page), 1);
      usage.push(page);
      steps.push({ page, frames: [...frames], fault: false, replaced: null });
    } else {
      faults++;
      const emptyIdx = frames.indexOf(null);
      if (emptyIdx !== -1) {
        frames[emptyIdx] = page;
        usage.push(page);
        steps.push({ page, frames: [...frames], fault: true, replaced: null });
      } else {
        const lruPage = usage.shift()!;
        const idx = frames.indexOf(lruPage);
        frames[idx] = page;
        usage.push(page);
        steps.push({ page, frames: [...frames], fault: true, replaced: lruPage });
      }
    }
  }

  return { steps, totalFaults: faults, totalHits: pages.length - faults, faultRate: faults / pages.length };
}

export function optimal(pages: number[], frameCount: number): PageResult {
  const frames: (number | null)[] = Array(frameCount).fill(null);
  const steps: PageStep[] = [];
  let faults = 0;

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    if (frames.includes(page)) {
      steps.push({ page, frames: [...frames], fault: false, replaced: null });
    } else {
      faults++;
      const emptyIdx = frames.indexOf(null);
      if (emptyIdx !== -1) {
        frames[emptyIdx] = page;
        steps.push({ page, frames: [...frames], fault: true, replaced: null });
      } else {
        // Find the page used farthest in future
        let farthest = -1;
        let victimIdx = 0;
        for (let f = 0; f < frames.length; f++) {
          const nextUse = pages.indexOf(frames[f]!, i + 1);
          if (nextUse === -1) {
            victimIdx = f;
            break;
          }
          if (nextUse > farthest) {
            farthest = nextUse;
            victimIdx = f;
          }
        }
        const replaced = frames[victimIdx];
        frames[victimIdx] = page;
        steps.push({ page, frames: [...frames], fault: true, replaced });
      }
    }
  }

  return { steps, totalFaults: faults, totalHits: pages.length - faults, faultRate: faults / pages.length };
}
