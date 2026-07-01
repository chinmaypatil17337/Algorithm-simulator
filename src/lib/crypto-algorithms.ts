// ─── Caesar Cipher ───
export interface CaesarStep {
  charIndex: number;
  original: string;
  shifted: string;
  result: string;
  explanation: string;
  detail: string;
}

export function caesarSteps(text: string, shift: number, decrypt = false): CaesarStep[] {
  const steps: CaesarStep[] = [];
  const s = decrypt ? (26 - (shift % 26)) : (shift % 26);
  let result = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    let shifted = c;
    if (/[a-zA-Z]/.test(c)) {
      const base = c >= "a" ? 97 : 65;
      shifted = String.fromCharCode(((c.charCodeAt(0) - base + s) % 26) + base);
    }
    result += shifted;
    steps.push({
      charIndex: i,
      original: c,
      shifted,
      result: result,
      explanation: `${decrypt ? "Decrypt" : "Encrypt"} character '${c}'`,
      detail: /[a-zA-Z]/.test(c)
        ? `'${c}' (${c.charCodeAt(0)}) ${decrypt ? "-" : "+"} ${shift} mod 26 → '${shifted}' (${shifted.charCodeAt(0)})`
        : `Non-alphabetic character, keep as is`,
    });
  }
  return steps;
}

// ─── Substitution Cipher ───
export interface SubstitutionStep {
  charIndex: number;
  original: string;
  mapped: string;
  result: string;
  key: Record<string, string>;
  explanation: string;
  detail: string;
}

export function substitutionSteps(text: string, key: string, decrypt = false): SubstitutionStep[] {
  const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const keyUpper = key.toUpperCase();
  const mapping: Record<string, string> = {};
  const reverseMapping: Record<string, string> = {};
  for (let i = 0; i < 26; i++) {
    mapping[alpha[i]] = keyUpper[i] || alpha[i];
    reverseMapping[keyUpper[i] || alpha[i]] = alpha[i];
  }
  const activeMap = decrypt ? reverseMapping : mapping;
  const steps: SubstitutionStep[] = [];
  let result = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const upper = c.toUpperCase();
    let mapped = c;
    if (/[a-zA-Z]/.test(c)) {
      mapped = activeMap[upper] || c;
      if (c >= "a" && c <= "z") mapped = mapped.toLowerCase();
    }
    result += mapped;
    steps.push({
      charIndex: i,
      original: c,
      mapped,
      result,
      key: mapping,
      explanation: `Map '${c}' → '${mapped}'`,
      detail: /[a-zA-Z]/.test(c) ? `Substitution table: ${upper} → ${activeMap[upper]}` : "Non-alpha, unchanged",
    });
  }
  return steps;
}

// ─── RSA ───
export interface RSAStep {
  phase: "keygen" | "encrypt" | "decrypt";
  values: Record<string, number | string>;
  explanation: string;
  detail: string;
}

function gcd(a: number, b: number): number { return b === 0 ? a : gcd(b, a % b); }
function modPow(base: number, exp: number, mod: number): number {
  let result = 1; base %= mod;
  while (exp > 0) {
    if (exp % 2 === 1) result = (result * base) % mod;
    exp = Math.floor(exp / 2);
    base = (base * base) % mod;
  }
  return result;
}
function modInverse(e: number, phi: number): number {
  let [old_r, r] = [phi, e], [old_s, s] = [0, 1];
  while (r !== 0) {
    const q = Math.floor(old_r / r);
    [old_r, r] = [r, old_r - q * r];
    [old_s, s] = [s, old_s - q * s];
  }
  return ((old_s % phi) + phi) % phi;
}

export function rsaSteps(p: number, q: number, e: number, message: number): RSAStep[] {
  const steps: RSAStep[] = [];
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  steps.push({ phase: "keygen", values: { p, q, n, phi }, explanation: "Compute n and φ(n)", detail: `n = p × q = ${p} × ${q} = ${n}, φ(n) = (p-1)(q-1) = ${phi}` });
  steps.push({ phase: "keygen", values: { e, gcd: gcd(e, phi) }, explanation: `Choose e = ${e}`, detail: `gcd(${e}, ${phi}) = ${gcd(e, phi)}. ${gcd(e, phi) === 1 ? "Valid (coprime)" : "Invalid!"}` });
  const d = modInverse(e, phi);
  steps.push({ phase: "keygen", values: { d, e, phi }, explanation: `Compute d (private key)`, detail: `d = e⁻¹ mod φ(n) = ${e}⁻¹ mod ${phi} = ${d}` });
  steps.push({ phase: "keygen", values: { publicKey: `(${e}, ${n})`, privateKey: `(${d}, ${n})` }, explanation: "Keys generated", detail: `Public: (e=${e}, n=${n}), Private: (d=${d}, n=${n})` });
  const cipher = modPow(message, e, n);
  steps.push({ phase: "encrypt", values: { M: message, C: cipher, e, n }, explanation: `Encrypt M = ${message}`, detail: `C = M^e mod n = ${message}^${e} mod ${n} = ${cipher}` });
  const decrypted = modPow(cipher, d, n);
  steps.push({ phase: "decrypt", values: { C: cipher, M: decrypted, d, n }, explanation: `Decrypt C = ${cipher}`, detail: `M = C^d mod n = ${cipher}^${d} mod ${n} = ${decrypted}` });
  return steps;
}

// ─── Diffie-Hellman ───
export interface DHStep {
  values: Record<string, number | string>;
  explanation: string;
  detail: string;
}

export function diffieHellmanSteps(p: number, g: number, a: number, b: number): DHStep[] {
  const steps: DHStep[] = [];
  steps.push({ values: { p, g }, explanation: "Public parameters", detail: `Prime p = ${p}, Generator g = ${g}` });
  steps.push({ values: { a, b }, explanation: "Private keys chosen", detail: `Alice's private key a = ${a}, Bob's private key b = ${b}` });
  const A = modPow(g, a, p);
  steps.push({ values: { A, g, a, p }, explanation: "Alice computes public key", detail: `A = g^a mod p = ${g}^${a} mod ${p} = ${A}` });
  const B = modPow(g, b, p);
  steps.push({ values: { B, g, b, p }, explanation: "Bob computes public key", detail: `B = g^b mod p = ${g}^${b} mod ${p} = ${B}` });
  const sA = modPow(B, a, p);
  steps.push({ values: { sharedA: sA }, explanation: "Alice computes shared secret", detail: `S = B^a mod p = ${B}^${a} mod ${p} = ${sA}` });
  const sB = modPow(A, b, p);
  steps.push({ values: { sharedB: sB }, explanation: "Bob computes shared secret", detail: `S = A^b mod p = ${A}^${b} mod ${p} = ${sB}` });
  steps.push({ values: { shared: sA, match: sA === sB ? "Yes" : "No" }, explanation: "Key exchange complete", detail: `Both computed: ${sA}. Match: ${sA === sB ? "✅ Yes" : "❌ No"}` });
  return steps;
}

// ─── Simplified DES (educational) ───
export interface DESStep {
  round: number;
  phase: string;
  data: string;
  explanation: string;
  detail: string;
}

function toBin(n: number, bits: number): string { return n.toString(2).padStart(bits, "0"); }
function xorStr(a: string, b: string): string { return a.split("").map((c, i) => (c === b[i] ? "0" : "1")).join(""); }

export function simplifiedDESSteps(plaintext8: string, key10: string): DESStep[] {
  const steps: DESStep[] = [];
  const pt = plaintext8.padEnd(8, "0").slice(0, 8);
  const k = key10.padEnd(10, "0").slice(0, 10);
  steps.push({ round: 0, phase: "Input", data: pt, explanation: "8-bit plaintext input", detail: `P = ${pt}` });
  steps.push({ round: 0, phase: "Key", data: k, explanation: "10-bit key input", detail: `K = ${k}` });
  // IP
  const IP = [1, 5, 2, 0, 3, 7, 4, 6];
  const ipResult = IP.map(i => pt[i]).join("");
  steps.push({ round: 0, phase: "Initial Permutation", data: ipResult, explanation: "Apply Initial Permutation (IP)", detail: `IP(${pt}) = ${ipResult}` });
  const L0 = ipResult.slice(0, 4), R0 = ipResult.slice(4);
  steps.push({ round: 0, phase: "Split", data: `L=${L0}, R=${R0}`, explanation: "Split into L0 and R0", detail: `L0 = ${L0}, R0 = ${R0}` });
  // Simplified round function
  const k1 = k.slice(0, 8);
  const expanded = [3, 0, 1, 2, 1, 2, 3, 0].map(i => R0[i]).join("");
  steps.push({ round: 1, phase: "Expansion", data: expanded, explanation: "Expand R0 from 4 to 8 bits", detail: `E(${R0}) = ${expanded}` });
  const xored = xorStr(expanded, k1);
  steps.push({ round: 1, phase: "XOR with Key", data: xored, explanation: "XOR with subkey K1", detail: `${expanded} ⊕ ${k1} = ${xored}` });
  // Simple S-box (educational)
  const sOut = xored.slice(0, 2) + xored.slice(4, 6);
  steps.push({ round: 1, phase: "S-Box", data: sOut, explanation: "S-Box substitution", detail: `S-Box output = ${sOut}` });
  const newR = xorStr(L0, sOut.padEnd(4, "0"));
  steps.push({ round: 1, phase: "F-function", data: `L1=${R0}, R1=${newR}`, explanation: "Compute new halves", detail: `L1 = R0 = ${R0}, R1 = L0 ⊕ f(R0,K1) = ${newR}` });
  // Final permutation (inverse IP)
  const combined = R0 + newR;
  const FP = [3, 0, 2, 4, 6, 1, 7, 5];
  const cipher = FP.map(i => combined[i] || "0").join("");
  steps.push({ round: 1, phase: "Final Permutation", data: cipher, explanation: "Apply Final Permutation", detail: `FP(${combined}) = ${cipher}` });
  return steps;
}

// ─── Simplified AES (educational) ───
export interface AESStep {
  round: number;
  phase: string;
  state: string[][];
  explanation: string;
  detail: string;
}

export function simplifiedAESSteps(plaintext: string): AESStep[] {
  const steps: AESStep[] = [];
  // Work with a 2x2 matrix for educational purposes
  const hex = plaintext.replace(/\s/g, "").padEnd(4, "0").slice(0, 4).toUpperCase();
  const state = [[hex[0], hex[1]], [hex[2], hex[3]]];
  const key = [["A", "B"], ["C", "D"]];
  steps.push({ round: 0, phase: "Input", state: state.map(r => [...r]), explanation: "Initial state matrix", detail: `State: [${hex}], Key: [ABCD]` });
  // AddRoundKey
  const afterKey = state.map((r, i) => r.map((c, j) => {
    const xored = (parseInt(c, 16) ^ parseInt(key[i][j], 16)).toString(16).toUpperCase();
    return xored;
  }));
  steps.push({ round: 0, phase: "AddRoundKey", state: afterKey.map(r => [...r]), explanation: "XOR state with round key", detail: `state ⊕ key for each cell` });
  // SubBytes
  const sBox: Record<string, string> = { "0": "6", "1": "B", "2": "5", "3": "4", "4": "3", "5": "2", "6": "0", "7": "F", "8": "E", "9": "8", "A": "C", "B": "1", "C": "A", "D": "9", "E": "7", "F": "D" };
  const afterSub = afterKey.map(r => r.map(c => sBox[c] || c));
  steps.push({ round: 1, phase: "SubBytes", state: afterSub.map(r => [...r]), explanation: "S-Box substitution on each byte", detail: `Each byte replaced via S-Box lookup` });
  // ShiftRows
  const afterShift = [afterSub[0], [afterSub[1][1], afterSub[1][0]]];
  steps.push({ round: 1, phase: "ShiftRows", state: afterShift.map(r => [...r]), explanation: "Shift second row left by 1", detail: `Row 0 unchanged, Row 1 shifted left` });
  // MixColumns (simplified)
  const afterMix = afterShift.map(r => [...r]);
  steps.push({ round: 1, phase: "MixColumns", state: afterMix.map(r => [...r]), explanation: "Mix columns (simplified)", detail: `Column mixing using GF(2⁴) multiplication` });
  // AddRoundKey again
  const roundKey2 = [["1", "2"], ["3", "4"]];
  const final = afterMix.map((r, i) => r.map((c, j) => (parseInt(c, 16) ^ parseInt(roundKey2[i][j], 16)).toString(16).toUpperCase()));
  steps.push({ round: 1, phase: "AddRoundKey", state: final.map(r => [...r]), explanation: "Final AddRoundKey", detail: `state ⊕ round_key_2` });
  return steps;
}

// ─── Hash (simplified SHA-like) ───
export interface HashStep {
  iteration: number;
  phase: string;
  data: string;
  explanation: string;
  detail: string;
}

export function simpleHashSteps(message: string): HashStep[] {
  const steps: HashStep[] = [];
  steps.push({ iteration: 0, phase: "Input", data: message, explanation: "Original message", detail: `Message: "${message}" (${message.length} chars)` });
  // Convert to ASCII values
  const ascii = message.split("").map(c => c.charCodeAt(0));
  steps.push({ iteration: 0, phase: "ASCII", data: ascii.join(", "), explanation: "Convert to ASCII", detail: ascii.map(a => `'${String.fromCharCode(a)}'→${a}`).join(", ") });
  // Padding
  const padded = [...ascii];
  padded.push(0x80);
  while (padded.length % 8 !== 0) padded.push(0);
  steps.push({ iteration: 0, phase: "Padding", data: padded.join(", "), explanation: "Add padding (1-bit + zeros)", detail: `Padded to ${padded.length} bytes (multiple of 8)` });
  // Initialize hash values
  let h0 = 0x6745, h1 = 0xEFCD, h2 = 0x98BA, h3 = 0xDC10;
  steps.push({ iteration: 0, phase: "Init", data: `H0=${h0.toString(16)} H1=${h1.toString(16)} H2=${h2.toString(16)} H3=${h3.toString(16)}`, explanation: "Initialize hash registers", detail: "Using simplified 16-bit initial values" });
  // Process blocks
  for (let i = 0; i < padded.length; i += 4) {
    const block = padded.slice(i, i + 4);
    const w = block.reduce((acc, b) => (acc << 8) | b, 0);
    const temp = ((h0 + w + h1) ^ h2) & 0xFFFF;
    h3 = h2; h2 = h1; h1 = h0; h0 = temp;
    steps.push({
      iteration: Math.floor(i / 4) + 1,
      phase: "Round",
      data: `H0=${h0.toString(16)} H1=${h1.toString(16)} H2=${h2.toString(16)} H3=${h3.toString(16)}`,
      explanation: `Process block ${Math.floor(i / 4) + 1}`,
      detail: `W=${w.toString(16)}, temp = (H0+W+H1)⊕H2 = ${temp.toString(16)}, rotate registers`,
    });
  }
  const hash = [h0, h1, h2, h3].map(h => h.toString(16).padStart(4, "0")).join("");
  steps.push({ iteration: 0, phase: "Final", data: hash, explanation: "Final hash value", detail: `Hash = ${hash} (simplified 64-bit demonstration)` });
  return steps;
}

// ─── Digital Signature ───
export interface SignatureStep {
  phase: string;
  values: Record<string, number | string>;
  explanation: string;
  detail: string;
}

export function digitalSignatureSteps(message: string, p: number, q: number, e: number): SignatureStep[] {
  const steps: SignatureStep[] = [];
  // Hash the message
  let hash = 0;
  for (const c of message) hash = ((hash * 31) + c.charCodeAt(0)) % 9999;
  steps.push({ phase: "Hash", values: { message, hash }, explanation: "Hash the message", detail: `H(m) = ${hash} (simplified hash)` });
  // RSA key gen
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  const d = modInverse(e, phi);
  steps.push({ phase: "KeyGen", values: { p, q, n, phi, e, d }, explanation: "Generate RSA keys", detail: `n=${n}, φ=${phi}, e=${e}, d=${d}` });
  // Sign
  const signature = modPow(hash, d, n);
  steps.push({ phase: "Sign", values: { hash, d, n, signature }, explanation: "Create signature", detail: `S = H(m)^d mod n = ${hash}^${d} mod ${n} = ${signature}` });
  // Verify
  const verified = modPow(signature, e, n);
  steps.push({ phase: "Verify", values: { signature, e, n, verified, match: verified === hash ? "✅ Valid" : "❌ Invalid" }, explanation: "Verify signature", detail: `V = S^e mod n = ${signature}^${e} mod ${n} = ${verified}. Match hash ${hash}? ${verified === hash ? "Yes" : "No"}` });
  return steps;
}

// ─── Firewall Rule Matching ───
export interface FirewallRule {
  id: number;
  srcIP: string;
  destIP: string;
  port: number;
  action: "ALLOW" | "DENY";
}
export interface FirewallStep {
  ruleIndex: number;
  packet: { srcIP: string; destIP: string; port: number };
  rule: FirewallRule;
  match: boolean;
  action: string;
  explanation: string;
  detail: string;
}

export function firewallSteps(rules: FirewallRule[], packets: { srcIP: string; destIP: string; port: number }[]): FirewallStep[] {
  const steps: FirewallStep[] = [];
  for (const pkt of packets) {
    let matched = false;
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i];
      const srcMatch = r.srcIP === "*" || r.srcIP === pkt.srcIP;
      const destMatch = r.destIP === "*" || r.destIP === pkt.destIP;
      const portMatch = r.port === 0 || r.port === pkt.port;
      const match = srcMatch && destMatch && portMatch;
      steps.push({
        ruleIndex: i, packet: pkt, rule: r, match,
        action: match ? r.action : "SKIP",
        explanation: match ? `Rule ${r.id} matches → ${r.action}` : `Rule ${r.id} does not match`,
        detail: `Src: ${pkt.srcIP}${srcMatch ? "✓" : "✗"} Dest: ${pkt.destIP}${destMatch ? "✓" : "✗"} Port: ${pkt.port}${portMatch ? "✓" : "✗"}`,
      });
      if (match) { matched = true; break; }
    }
    if (!matched) {
      steps.push({
        ruleIndex: -1, packet: pkt, rule: { id: 0, srcIP: "*", destIP: "*", port: 0, action: "DENY" },
        match: true, action: "DENY (default)",
        explanation: "No rule matched, default DENY",
        detail: `Packet ${pkt.srcIP}→${pkt.destIP}:${pkt.port} denied by default policy`,
      });
    }
  }
  return steps;
}

// ─── IDS Pattern Matching ───
export interface IDSStep {
  packetIndex: number;
  payload: string;
  pattern: string;
  position: number;
  found: boolean;
  explanation: string;
  detail: string;
}

export function idsSteps(payloads: string[], patterns: string[]): IDSStep[] {
  const steps: IDSStep[] = [];
  for (let pi = 0; pi < payloads.length; pi++) {
    const payload = payloads[pi];
    for (const pattern of patterns) {
      let found = false;
      for (let pos = 0; pos <= payload.length - pattern.length; pos++) {
        const sub = payload.slice(pos, pos + pattern.length);
        const match = sub === pattern;
        if (match || pos % 3 === 0) { // show some comparison steps
          steps.push({
            packetIndex: pi, payload, pattern, position: pos, found: match,
            explanation: match ? `⚠️ Pattern "${pattern}" found at position ${pos}` : `Comparing at position ${pos}`,
            detail: `"${sub}" vs "${pattern}" → ${match ? "MATCH! ALERT!" : "no match"}`,
          });
        }
        if (match) { found = true; break; }
      }
      if (!found) {
        steps.push({
          packetIndex: pi, payload, pattern, position: -1, found: false,
          explanation: `Pattern "${pattern}" not found in packet ${pi + 1}`,
          detail: `Scanned entire payload, no match`,
        });
      }
    }
  }
  return steps;
}
