// FIRST, FOLLOW, LL(1) Parsing Table, Shift-Reduce Parsing

export interface Grammar {
  nonTerminals: string[];
  terminals: string[];
  productions: { lhs: string; rhs: string[] }[];
  start: string;
}

export interface FirstFollowStep {
  action: string;
  explanation: string;
  detail: string;
  firstSets: Record<string, Set<string>>;
  followSets: Record<string, Set<string>>;
}

export function parseGrammar(input: string): Grammar {
  const lines = input.split("\n").filter((l) => l.trim());
  const productions: { lhs: string; rhs: string[] }[] = [];
  const nonTerminals = new Set<string>();
  const allSymbols = new Set<string>();

  for (const line of lines) {
    const [lhs, rhsPart] = line.split("->").map((s) => s.trim());
    if (!lhs || !rhsPart) continue;
    nonTerminals.add(lhs);
    const alternatives = rhsPart.split("|").map((s) => s.trim());
    for (const alt of alternatives) {
      const symbols = alt.split(/\s+/).filter(Boolean);
      productions.push({ lhs, rhs: symbols });
      symbols.forEach((s) => allSymbols.add(s));
    }
  }

  const terminals = [...allSymbols].filter((s) => !nonTerminals.has(s) && s !== "ε");
  return { nonTerminals: [...nonTerminals], terminals, productions, start: [...nonTerminals][0] };
}

function serializeSets(sets: Map<string, Set<string>>): Record<string, Set<string>> {
  const result: Record<string, Set<string>> = {};
  sets.forEach((v, k) => { result[k] = new Set(v); });
  return result;
}

export function computeFirstFollowSteps(grammar: Grammar): FirstFollowStep[] {
  const steps: FirstFollowStep[] = [];
  const firstSets = new Map<string, Set<string>>();
  const followSets = new Map<string, Set<string>>();

  grammar.nonTerminals.forEach((nt) => {
    firstSets.set(nt, new Set());
    followSets.set(nt, new Set());
  });
  grammar.terminals.forEach((t) => firstSets.set(t, new Set([t])));
  firstSets.set("ε", new Set(["ε"]));

  // Compute FIRST sets
  let changed = true;
  let iteration = 0;
  while (changed && iteration < 50) {
    changed = false;
    iteration++;
    for (const prod of grammar.productions) {
      const { lhs, rhs } = prod;
      const firstOfLHS = firstSets.get(lhs)!;
      let allCanBeEmpty = true;

      for (const symbol of rhs) {
        const firstOfSym = firstSets.get(symbol) || new Set([symbol]);
        for (const f of firstOfSym) {
          if (f !== "ε" && !firstOfLHS.has(f)) {
            firstOfLHS.add(f);
            changed = true;
          }
        }
        if (!firstOfSym.has("ε")) {
          allCanBeEmpty = false;
          break;
        }
      }

      if (allCanBeEmpty && !firstOfLHS.has("ε")) {
        firstOfLHS.add("ε");
        changed = true;
      }
    }
  }

  steps.push({
    action: "Computed FIRST sets",
    explanation: "FIRST(X) is the set of terminals that can appear as the first symbol of any string derived from X.",
    detail: grammar.nonTerminals.map((nt) => `FIRST(${nt}) = {${[...firstSets.get(nt)!].join(", ")}}`).join(" | "),
    firstSets: serializeSets(firstSets),
    followSets: serializeSets(followSets),
  });

  // Compute FOLLOW sets
  followSets.get(grammar.start)!.add("$");
  steps.push({
    action: `Added $ to FOLLOW(${grammar.start})`,
    explanation: "The start symbol always has $ (end marker) in its FOLLOW set.",
    detail: `FOLLOW(${grammar.start}) = {$}`,
    firstSets: serializeSets(firstSets),
    followSets: serializeSets(followSets),
  });

  changed = true;
  iteration = 0;
  while (changed && iteration < 50) {
    changed = false;
    iteration++;
    for (const prod of grammar.productions) {
      const { lhs, rhs } = prod;
      for (let i = 0; i < rhs.length; i++) {
        const B = rhs[i];
        if (!grammar.nonTerminals.includes(B)) continue;
        const followB = followSets.get(B)!;

        // Everything after B
        const beta = rhs.slice(i + 1);
        if (beta.length > 0) {
          // Add FIRST(beta) - ε to FOLLOW(B)
          let allEpsilon = true;
          for (const sym of beta) {
            const firstOfSym = firstSets.get(sym) || new Set([sym]);
            for (const f of firstOfSym) {
              if (f !== "ε" && !followB.has(f)) {
                followB.add(f);
                changed = true;
              }
            }
            if (!firstOfSym.has("ε")) { allEpsilon = false; break; }
          }
          if (allEpsilon) {
            for (const f of followSets.get(lhs)!) {
              if (!followB.has(f)) { followB.add(f); changed = true; }
            }
          }
        } else {
          // B is at end, add FOLLOW(lhs) to FOLLOW(B)
          for (const f of followSets.get(lhs)!) {
            if (!followB.has(f)) { followB.add(f); changed = true; }
          }
        }
      }
    }
  }

  steps.push({
    action: "Computed FOLLOW sets",
    explanation: "FOLLOW(A) is the set of terminals that can appear immediately after A in any sentential form.",
    detail: grammar.nonTerminals.map((nt) => `FOLLOW(${nt}) = {${[...followSets.get(nt)!].join(", ")}}`).join(" | "),
    firstSets: serializeSets(firstSets),
    followSets: serializeSets(followSets),
  });

  // Add per-production steps
  for (const prod of grammar.productions) {
    const firstOfRHS = new Set<string>();
    let allEps = true;
    for (const sym of prod.rhs) {
      const f = firstSets.get(sym) || new Set([sym]);
      f.forEach((x) => { if (x !== "ε") firstOfRHS.add(x); });
      if (!f.has("ε")) { allEps = false; break; }
    }
    if (allEps) firstOfRHS.add("ε");

    steps.push({
      action: `Production: ${prod.lhs} → ${prod.rhs.join(" ")}`,
      explanation: `FIRST of RHS = {${[...firstOfRHS].join(", ")}}`,
      detail: `This production is used for terminals: {${[...firstOfRHS].filter((x) => x !== "ε").join(", ")}}${firstOfRHS.has("ε") ? ` and FOLLOW(${prod.lhs}) = {${[...followSets.get(prod.lhs)!].join(", ")}}` : ""}`,
      firstSets: serializeSets(firstSets),
      followSets: serializeSets(followSets),
    });
  }

  return steps;
}

export interface LL1TableEntry {
  nonTerminal: string;
  terminal: string;
  production: string;
}

export function buildLL1Table(grammar: Grammar, firstFollowSteps: FirstFollowStep[]): LL1TableEntry[] {
  const lastStep = firstFollowSteps[firstFollowSteps.length - 1];
  if (!lastStep) return [];
  const firstSets = lastStep.firstSets;
  const followSets = lastStep.followSets;
  const entries: LL1TableEntry[] = [];

  for (const prod of grammar.productions) {
    const firstOfRHS = new Set<string>();
    let allEps = true;
    for (const sym of prod.rhs) {
      const f = firstSets[sym] || new Set([sym]);
      f.forEach((x: string) => { if (x !== "ε") firstOfRHS.add(x); });
      if (!f.has("ε")) { allEps = false; break; }
    }

    for (const t of firstOfRHS) {
      entries.push({ nonTerminal: prod.lhs, terminal: t, production: `${prod.lhs} → ${prod.rhs.join(" ")}` });
    }

    if (allEps) {
      const follow = followSets[prod.lhs] || new Set();
      for (const t of follow) {
        entries.push({ nonTerminal: prod.lhs, terminal: t, production: `${prod.lhs} → ${prod.rhs.join(" ")}` });
      }
    }
  }

  return entries;
}

export interface ShiftReduceStep {
  stack: string[];
  input: string[];
  action: string;
  explanation: string;
  detail: string;
}

export function shiftReduceSteps(grammar: Grammar, inputStr: string): ShiftReduceStep[] {
  const tokens = inputStr.trim().split(/\s+/).concat(["$"]);
  const steps: ShiftReduceStep[] = [];
  const stack: string[] = ["$"];
  let pos = 0;

  steps.push({
    stack: [...stack], input: tokens.slice(pos),
    action: "Initialize", explanation: "Push $ onto stack. Input is prepared.",
    detail: "The shift-reduce parser starts with $ on the stack.",
  });

  let maxIter = 100;
  while (maxIter-- > 0) {
    // Try to reduce
    let reduced = false;
    for (const prod of grammar.productions) {
      const rhs = prod.rhs;
      if (rhs.length === 1 && rhs[0] === "ε") continue;
      const stackTop = stack.slice(-rhs.length);
      if (stackTop.length === rhs.length && stackTop.every((s, i) => s === rhs[i])) {
        stack.splice(-rhs.length, rhs.length);
        stack.push(prod.lhs);
        steps.push({
          stack: [...stack], input: tokens.slice(pos),
          action: `Reduce: ${prod.lhs} → ${rhs.join(" ")}`,
          explanation: `Top of stack matches RHS of production ${prod.lhs} → ${rhs.join(" ")}`,
          detail: `Replaced [${rhs.join(", ")}] with ${prod.lhs} on stack.`,
        });
        reduced = true;
        break;
      }
    }
    if (reduced) {
      // Check acceptance
      if (stack.length === 2 && stack[0] === "$" && stack[1] === grammar.start && tokens[pos] === "$") {
        steps.push({
          stack: [...stack], input: tokens.slice(pos),
          action: "Accept!", explanation: "Stack has $ and start symbol, input is $.",
          detail: "The input string is successfully parsed!",
        });
        break;
      }
      continue;
    }

    // Shift
    if (pos < tokens.length && tokens[pos] !== "$") {
      stack.push(tokens[pos]);
      steps.push({
        stack: [...stack], input: tokens.slice(pos + 1),
        action: `Shift: ${tokens[pos]}`,
        explanation: `No reduction possible. Shift next input symbol '${tokens[pos]}' onto stack.`,
        detail: `Stack grows, input pointer advances.`,
      });
      pos++;
    } else if (tokens[pos] === "$") {
      // Try one more reduce or fail
      if (stack.length === 2 && stack[0] === "$" && stack[1] === grammar.start) {
        steps.push({
          stack: [...stack], input: ["$"],
          action: "Accept!", explanation: "Parsing complete.",
          detail: "The input string is accepted by the grammar.",
        });
      } else {
        steps.push({
          stack: [...stack], input: ["$"],
          action: "Error / No more reductions",
          explanation: "Cannot reduce further and input is exhausted.",
          detail: "The string may not belong to this grammar or needs operator precedence.",
        });
      }
      break;
    }
  }

  return steps;
}

export const GRAMMAR_EXAMPLE = `E -> T E'
E' -> + T E' | ε
T -> F T'
T' -> * F T' | ε
F -> ( E ) | id`;

export const SR_GRAMMAR_EXAMPLE = `E -> E + T
E -> T
T -> T * F
T -> F
F -> ( E )
F -> id`;
