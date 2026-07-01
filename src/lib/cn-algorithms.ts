// ── CRC ──
export function crcCompute(data: string, generator: string): { quotient: string; remainder: string; transmitted: string; steps: string[] } {
  const steps: string[] = [];
  const genLen = generator.length;
  const padded = data + "0".repeat(genLen - 1);
  const bits = padded.split("").map(Number);
  steps.push(`Appended ${genLen - 1} zeros: ${padded}`);
  const gen = generator.split("").map(Number);
  for (let i = 0; i <= bits.length - genLen; i++) {
    if (bits[i] === 0) continue;
    for (let j = 0; j < genLen; j++) bits[i + j] ^= gen[j];
    steps.push(`XOR at bit ${i}: ${bits.join("")}`);
  }
  const remainder = bits.slice(-genLen + 1).join("");
  const transmitted = data + remainder;
  steps.push(`Remainder (CRC): ${remainder}`);
  steps.push(`Transmitted data: ${transmitted}`);
  return { quotient: "", remainder, transmitted, steps };
}

export function crcVerify(received: string, generator: string): { valid: boolean; remainder: string; steps: string[] } {
  const steps: string[] = [];
  const genLen = generator.length;
  const bits = received.split("").map(Number);
  const gen = generator.split("").map(Number);
  steps.push(`Received: ${received}`);
  for (let i = 0; i <= bits.length - genLen; i++) {
    if (bits[i] === 0) continue;
    for (let j = 0; j < genLen; j++) bits[i + j] ^= gen[j];
    steps.push(`XOR at bit ${i}: ${bits.join("")}`);
  }
  const remainder = bits.slice(-genLen + 1).join("");
  const valid = remainder.split("").every(b => b === "0");
  steps.push(`Remainder: ${remainder} → ${valid ? "No Error" : "Error Detected"}`);
  return { valid, remainder, steps };
}

// ── Hamming Code ──
export function hammingEncode(dataBits: string): { encoded: string; steps: string[]; parityPositions: number[] } {
  const steps: string[] = [];
  const d = dataBits.split("").map(Number);
  let r = 0;
  while ((1 << r) < d.length + r + 1) r++;
  const n = d.length + r;
  const code = new Array(n + 1).fill(0);
  const parityPositions: number[] = [];
  let di = 0;
  for (let i = 1; i <= n; i++) {
    if ((i & (i - 1)) === 0) { parityPositions.push(i); }
    else { code[i] = d[di++]; }
  }
  steps.push(`Data bits: ${dataBits}, Parity bits needed: ${r}, Total bits: ${n}`);
  steps.push(`Parity positions: ${parityPositions.join(", ")}`);
  for (const p of parityPositions) {
    let parity = 0;
    for (let i = p; i <= n; i++) {
      if (i & p) parity ^= code[i];
    }
    code[p] = parity;
    steps.push(`P${p} = ${parity} (checks bits: ${Array.from({ length: n }, (_, j) => j + 1).filter(i => i & p).join(",")})`);
  }
  const encoded = code.slice(1).join("");
  steps.push(`Encoded: ${encoded}`);
  return { encoded, steps, parityPositions };
}

export function hammingDetect(received: string): { errorPos: number; corrected: string; steps: string[] } {
  const steps: string[] = [];
  const bits = [0, ...received.split("").map(Number)];
  const n = received.length;
  let errorPos = 0;
  let r = 0;
  while ((1 << r) <= n) {
    const p = 1 << r;
    let parity = 0;
    for (let i = p; i <= n; i++) {
      if (i & p) parity ^= bits[i];
    }
    steps.push(`Check P${p}: parity = ${parity}`);
    if (parity) errorPos += p;
    r++;
  }
  if (errorPos === 0) {
    steps.push("No error detected.");
  } else {
    steps.push(`Error at position: ${errorPos}`);
    bits[errorPos] ^= 1;
    steps.push(`Corrected bit ${errorPos}: ${bits[errorPos]}`);
  }
  const corrected = bits.slice(1).join("");
  return { errorPos, corrected, steps };
}

// ── Stop-and-Wait ARQ ──
export interface ARQFrame { seq: number; status: "sent" | "ack" | "timeout" | "lost"; time: number; }
export function stopAndWaitSim(totalFrames: number, lossIndices: number[]): { frames: ARQFrame[]; steps: string[] } {
  const steps: string[] = [];
  const frames: ARQFrame[] = [];
  let time = 0;
  for (let i = 0; i < totalFrames; i++) {
    const lost = lossIndices.includes(i);
    if (lost) {
      frames.push({ seq: i, status: "lost", time: time++ });
      steps.push(`Frame ${i} sent → Lost! Timeout.`);
      frames.push({ seq: i, status: "sent", time: time++ });
      steps.push(`Frame ${i} retransmitted → ACK received.`);
    } else {
      frames.push({ seq: i, status: "sent", time: time++ });
      steps.push(`Frame ${i} sent → ACK received.`);
    }
    frames.push({ seq: i, status: "ack", time: time++ });
  }
  return { frames, steps };
}

// ── Sliding Window (Go-Back-N) ──
export interface SWFrame { seq: number; status: "sent" | "ack" | "lost" | "resent"; window: number[]; }
export function goBackN(totalFrames: number, windowSize: number, lossIndex: number): { frames: SWFrame[]; steps: string[] } {
  const steps: string[] = [];
  const frames: SWFrame[] = [];
  let base = 0;
  while (base < totalFrames) {
    const end = Math.min(base + windowSize, totalFrames);
    const window = Array.from({ length: end - base }, (_, i) => base + i);
    for (let i = base; i < end; i++) {
      if (i === lossIndex && frames.filter(f => f.seq === i).length === 0) {
        frames.push({ seq: i, status: "lost", window });
        steps.push(`Frame ${i} sent → LOST (window: [${window.join(",")}])`);
      } else {
        frames.push({ seq: i, status: frames.some(f => f.seq === i && f.status === "lost") ? "resent" : "sent", window });
        steps.push(`Frame ${i} ${frames.some(f => f.seq === i && f.status === "lost") ? "re-sent" : "sent"} (window: [${window.join(",")}])`);
      }
    }
    if (window.includes(lossIndex) && !frames.some(f => f.seq === lossIndex && f.status === "ack")) {
      steps.push(`Timeout! Go back to frame ${lossIndex}. Resending from ${lossIndex}.`);
      base = lossIndex;
      lossIndex = -1; // don't lose again
    } else {
      for (let i = base; i < end; i++) {
        frames.push({ seq: i, status: "ack", window });
      }
      steps.push(`ACK for frames ${base}-${end - 1}`);
      base = end;
    }
  }
  return { frames, steps };
}

// ── Subnet Calculator ──
export interface SubnetResult {
  ip: string; mask: string; networkAddr: string; broadcastAddr: string;
  firstHost: string; lastHost: string; totalHosts: number; cidr: number; steps: string[];
}
export function subnetCalc(ip: string, cidr: number): SubnetResult {
  const steps: string[] = [];
  const parts = ip.split(".").map(Number);
  const ipNum = (parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3];
  const maskNum = cidr === 0 ? 0 : (~0 << (32 - cidr)) >>> 0;
  const mask = [(maskNum >>> 24) & 255, (maskNum >>> 16) & 255, (maskNum >>> 8) & 255, maskNum & 255].join(".");
  steps.push(`Subnet Mask: ${mask} (/${cidr})`);
  const netNum = (ipNum & maskNum) >>> 0;
  const networkAddr = [(netNum >>> 24) & 255, (netNum >>> 16) & 255, (netNum >>> 8) & 255, netNum & 255].join(".");
  steps.push(`Network Address: ${networkAddr}`);
  const hostBits = 32 - cidr;
  const totalHosts = Math.max(0, (1 << hostBits) - 2);
  const broadcastNum = (netNum | (~maskNum >>> 0)) >>> 0;
  const broadcastAddr = [(broadcastNum >>> 24) & 255, (broadcastNum >>> 16) & 255, (broadcastNum >>> 8) & 255, broadcastNum & 255].join(".");
  steps.push(`Broadcast Address: ${broadcastAddr}`);
  const firstNum = netNum + 1;
  const lastNum = broadcastNum - 1;
  const firstHost = [(firstNum >>> 24) & 255, (firstNum >>> 16) & 255, (firstNum >>> 8) & 255, firstNum & 255].join(".");
  const lastHost = [(lastNum >>> 24) & 255, (lastNum >>> 16) & 255, (lastNum >>> 8) & 255, lastNum & 255].join(".");
  steps.push(`Usable Hosts: ${firstHost} - ${lastHost} (${totalHosts} hosts)`);
  return { ip, mask, networkAddr, broadcastAddr, firstHost, lastHost, totalHosts, cidr, steps };
}
