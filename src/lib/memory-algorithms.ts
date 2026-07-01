// Memory Management Algorithm Logic

export interface MemoryBlock {
  id: number;
  size: number;
  allocated: string | null;
}

export interface AllocationResult {
  blocks: MemoryBlock[];
  allocated: boolean;
  blockIndex: number | null;
}

export function firstFit(blocks: MemoryBlock[], processSize: number, processName: string): AllocationResult {
  const result = blocks.map((b) => ({ ...b }));
  for (let i = 0; i < result.length; i++) {
    if (result[i].allocated === null && result[i].size >= processSize) {
      result[i].allocated = processName;
      return { blocks: result, allocated: true, blockIndex: i };
    }
  }
  return { blocks: result, allocated: false, blockIndex: null };
}

export function bestFit(blocks: MemoryBlock[], processSize: number, processName: string): AllocationResult {
  const result = blocks.map((b) => ({ ...b }));
  let bestIdx = -1;
  let bestSize = Infinity;

  for (let i = 0; i < result.length; i++) {
    if (result[i].allocated === null && result[i].size >= processSize && result[i].size < bestSize) {
      bestIdx = i;
      bestSize = result[i].size;
    }
  }

  if (bestIdx !== -1) {
    result[bestIdx].allocated = processName;
    return { blocks: result, allocated: true, blockIndex: bestIdx };
  }
  return { blocks: result, allocated: false, blockIndex: null };
}

export function worstFit(blocks: MemoryBlock[], processSize: number, processName: string): AllocationResult {
  const result = blocks.map((b) => ({ ...b }));
  let worstIdx = -1;
  let worstSize = -1;

  for (let i = 0; i < result.length; i++) {
    if (result[i].allocated === null && result[i].size >= processSize && result[i].size > worstSize) {
      worstIdx = i;
      worstSize = result[i].size;
    }
  }

  if (worstIdx !== -1) {
    result[worstIdx].allocated = processName;
    return { blocks: result, allocated: true, blockIndex: worstIdx };
  }
  return { blocks: result, allocated: false, blockIndex: null };
}
