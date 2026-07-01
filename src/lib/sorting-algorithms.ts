export interface SortStep {
  array: number[];
  comparing: number[];
  swapping: number[];
  sorted: number[];
  explanation: string;
  detail?: string;
}

export function bubbleSortSteps(input: number[]): SortStep[] {
  const arr = [...input];
  const steps: SortStep[] = [{ array: [...arr], comparing: [], swapping: [], sorted: [], explanation: "Initial array", detail: "Starting Bubble Sort" }];
  const n = arr.length;
  const sorted: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      steps.push({ array: [...arr], comparing: [j, j + 1], swapping: [], sorted: [...sorted], explanation: `Comparing ${arr[j]} and ${arr[j + 1]}`, detail: `Index ${j} vs ${j + 1}` });
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        steps.push({ array: [...arr], comparing: [], swapping: [j, j + 1], sorted: [...sorted], explanation: `Swapped ${arr[j + 1]} and ${arr[j]}`, detail: `${arr[j + 1]} > ${arr[j]}, so swap` });
      }
    }
    sorted.push(n - 1 - i);
  }
  sorted.push(0);
  steps.push({ array: [...arr], comparing: [], swapping: [], sorted: Array.from({ length: n }, (_, i) => i), explanation: "Array is sorted!", detail: `Final: [${arr.join(", ")}]` });
  return steps;
}

export function mergeSortSteps(input: number[]): SortStep[] {
  const steps: SortStep[] = [];
  const arr = [...input];
  steps.push({ array: [...arr], comparing: [], swapping: [], sorted: [], explanation: "Initial array", detail: "Starting Merge Sort — divide and conquer" });

  function merge(a: number[], l: number, m: number, r: number, offset: number) {
    const left = a.slice(l, m + 1);
    const right = a.slice(m + 1, r + 1);
    steps.push({ array: [...a], comparing: Array.from({ length: r - l + 1 }, (_, i) => offset + l + i), swapping: [], sorted: [], explanation: `Merging subarrays [${left}] and [${right}]`, detail: `Indices ${l} to ${r}` });
    let i = 0, j = 0, k = l;
    while (i < left.length && j < right.length) {
      if (left[i] <= right[j]) { a[k++] = left[i++]; } else { a[k++] = right[j++]; }
    }
    while (i < left.length) a[k++] = left[i++];
    while (j < right.length) a[k++] = right[j++];
    steps.push({ array: [...a], comparing: [], swapping: Array.from({ length: r - l + 1 }, (_, i) => offset + l + i), sorted: [], explanation: `Merged result: [${a.slice(l, r + 1)}]`, detail: `Subarray now sorted` });
  }

  function sort(a: number[], l: number, r: number, offset: number) {
    if (l < r) {
      const m = Math.floor((l + r) / 2);
      steps.push({ array: [...a], comparing: [offset + l, offset + m, offset + r], swapping: [], sorted: [], explanation: `Dividing [${a.slice(l, r + 1)}]`, detail: `Split at index ${m}` });
      sort(a, l, m, offset);
      sort(a, m + 1, r, offset);
      merge(a, l, m, r, offset);
    }
  }

  sort(arr, 0, arr.length - 1, 0);
  steps.push({ array: [...arr], comparing: [], swapping: [], sorted: Array.from({ length: arr.length }, (_, i) => i), explanation: "Array is sorted!", detail: `Final: [${arr.join(", ")}]` });
  return steps;
}

export function quickSortSteps(input: number[]): SortStep[] {
  const steps: SortStep[] = [];
  const arr = [...input];
  steps.push({ array: [...arr], comparing: [], swapping: [], sorted: [], explanation: "Initial array", detail: "Starting Quick Sort — partition-based" });

  function partition(a: number[], lo: number, hi: number): number {
    const pivot = a[hi];
    steps.push({ array: [...a], comparing: [hi], swapping: [], sorted: [], explanation: `Pivot chosen: ${pivot} (index ${hi})`, detail: `Partitioning [${a.slice(lo, hi + 1)}]` });
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      steps.push({ array: [...a], comparing: [j, hi], swapping: [], sorted: [], explanation: `Comparing ${a[j]} with pivot ${pivot}`, detail: a[j] <= pivot ? `${a[j]} ≤ ${pivot}, include in left` : `${a[j]} > ${pivot}, skip` });
      if (a[j] <= pivot) {
        i++;
        if (i !== j) {
          [a[i], a[j]] = [a[j], a[i]];
          steps.push({ array: [...a], comparing: [], swapping: [i, j], sorted: [], explanation: `Swapped ${a[j]} and ${a[i]}`, detail: `Moving smaller element left` });
        }
      }
    }
    [a[i + 1], a[hi]] = [a[hi], a[i + 1]];
    steps.push({ array: [...a], comparing: [], swapping: [i + 1, hi], sorted: [i + 1], explanation: `Pivot ${pivot} placed at index ${i + 1}`, detail: `Pivot is in its final position` });
    return i + 1;
  }

  function sort(a: number[], lo: number, hi: number) {
    if (lo < hi) {
      const p = partition(a, lo, hi);
      sort(a, lo, p - 1);
      sort(a, p + 1, hi);
    }
  }

  sort(arr, 0, arr.length - 1);
  steps.push({ array: [...arr], comparing: [], swapping: [], sorted: Array.from({ length: arr.length }, (_, i) => i), explanation: "Array is sorted!", detail: `Final: [${arr.join(", ")}]` });
  return steps;
}

export function binarySearchSteps(arr: number[], target: number): { steps: { lo: number; hi: number; mid: number; explanation: string; detail: string; found: boolean | null }[] } {
  const sorted = [...arr].sort((a, b) => a - b);
  const steps: { lo: number; hi: number; mid: number; explanation: string; detail: string; found: boolean | null }[] = [];
  let lo = 0, hi = sorted.length - 1;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (sorted[mid] === target) {
      steps.push({ lo, hi, mid, explanation: `Found ${target} at index ${mid}!`, detail: `arr[${mid}] = ${sorted[mid]} = target`, found: true });
      return { steps };
    } else if (sorted[mid] < target) {
      steps.push({ lo, hi, mid, explanation: `arr[${mid}] = ${sorted[mid]} < ${target}, search right half`, detail: `Update lo = ${mid + 1}`, found: null });
      lo = mid + 1;
    } else {
      steps.push({ lo, hi, mid, explanation: `arr[${mid}] = ${sorted[mid]} > ${target}, search left half`, detail: `Update hi = ${mid - 1}`, found: null });
      hi = mid - 1;
    }
  }
  steps.push({ lo, hi, mid: -1, explanation: `${target} not found in array`, detail: `Search space exhausted`, found: false });
  return { steps };
}
