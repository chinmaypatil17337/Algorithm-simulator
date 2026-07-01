// Intermediate Code Generation (Three Address Code) & Code Optimization

export interface TACStep {
  expression: string;
  action: string;
  explanation: string;
  detail: string;
  threeAddressCode: string[];
  tempCount: number;
}

export interface OptimizationStep {
  action: string;
  explanation: string;
  detail: string;
  codeBefore: string[];
  codeAfter: string[];
  technique: string;
}

// Simple expression parser for TAC generation
function tokenize(expr: string): string[] {
  const tokens: string[] = [];
  let i = 0;
  while (i < expr.length) {
    if (" \t".includes(expr[i])) { i++; continue; }
    if ("+-*/()=".includes(expr[i])) {
      tokens.push(expr[i]);
      i++;
    } else {
      let id = "";
      while (i < expr.length && !"+-*/()= \t".includes(expr[i])) {
        id += expr[i]; i++;
      }
      tokens.push(id);
    }
  }
  return tokens;
}

export function generateTACSteps(expression: string): TACStep[] {
  const steps: TACStep[] = [];
  const tac: string[] = [];
  let tempCount = 0;

  // Handle assignment: var = expr
  const assignMatch = expression.match(/^(\w+)\s*=\s*(.+)$/);
  if (!assignMatch) {
    // Try to parse as expression
    const result = parseExpr(tokenize(expression), steps, tac, { tempCount });
    tempCount = result.tempCount;
    return steps;
  }

  const [, target, expr] = assignMatch;
  const tokens = tokenize(expr);

  steps.push({
    expression, action: `Parsing assignment: ${target} = ${expr}`,
    explanation: "Break the expression into tokens and generate three-address code.",
    detail: `Target variable: ${target}, Expression: ${expr}`,
    threeAddressCode: [...tac], tempCount,
  });

  const result = parseExprSimple(tokens, steps, tac, { tempCount });
  tempCount = result.tempCount;

  tac.push(`${target} = ${result.place}`);
  steps.push({
    expression, action: `Final assignment: ${target} = ${result.place}`,
    explanation: "Assign the result of the expression to the target variable.",
    detail: `Three-address code: ${target} = ${result.place}`,
    threeAddressCode: [...tac], tempCount,
  });

  return steps;
}

interface ParseResult {
  place: string;
  tempCount: number;
}

function parseExprSimple(
  tokens: string[], steps: TACStep[], tac: string[], state: { tempCount: number }
): ParseResult {
  // Simple precedence: handle +- then */
  // Find last + or - not inside parens
  let depth = 0;
  let splitIdx = -1;
  let splitOp = "";

  for (let i = tokens.length - 1; i >= 0; i--) {
    if (tokens[i] === ")") depth++;
    else if (tokens[i] === "(") depth--;
    else if (depth === 0 && (tokens[i] === "+" || tokens[i] === "-")) {
      splitIdx = i;
      splitOp = tokens[i];
      break;
    }
  }

  if (splitIdx === -1) {
    // Try * or /
    depth = 0;
    for (let i = tokens.length - 1; i >= 0; i--) {
      if (tokens[i] === ")") depth++;
      else if (tokens[i] === "(") depth--;
      else if (depth === 0 && (tokens[i] === "*" || tokens[i] === "/")) {
        splitIdx = i;
        splitOp = tokens[i];
        break;
      }
    }
  }

  if (splitIdx === -1) {
    // Base case: single token or parenthesized
    if (tokens[0] === "(" && tokens[tokens.length - 1] === ")") {
      return parseExprSimple(tokens.slice(1, -1), steps, tac, state);
    }
    return { place: tokens.join(""), tempCount: state.tempCount };
  }

  const left = parseExprSimple(tokens.slice(0, splitIdx), steps, tac, state);
  state.tempCount = left.tempCount;
  const right = parseExprSimple(tokens.slice(splitIdx + 1), steps, tac, state);
  state.tempCount = right.tempCount;

  const temp = `t${state.tempCount++}`;
  const code = `${temp} = ${left.place} ${splitOp} ${right.place}`;
  tac.push(code);

  steps.push({
    expression: `${left.place} ${splitOp} ${right.place}`,
    action: `Generate: ${code}`,
    explanation: `Create temporary ${temp} for sub-expression ${left.place} ${splitOp} ${right.place}`,
    detail: `Operator: ${splitOp}, Left: ${left.place}, Right: ${right.place}`,
    threeAddressCode: [...tac],
    tempCount: state.tempCount,
  });

  return { place: temp, tempCount: state.tempCount };
}

function parseExpr(
  tokens: string[], steps: TACStep[], tac: string[], state: { tempCount: number }
): ParseResult {
  return parseExprSimple(tokens, steps, tac, state);
}

export function codeOptimizationSteps(inputCode: string[]): OptimizationStep[] {
  const steps: OptimizationStep[] = [];
  let code = [...inputCode];

  // 1. Constant Folding
  const folded: string[] = [];
  let didFold = false;
  for (const line of code) {
    const match = line.match(/^(\w+)\s*=\s*(\d+)\s*([+\-*/])\s*(\d+)$/);
    if (match) {
      const [, target, a, op, b] = match;
      const va = parseInt(a), vb = parseInt(b);
      let result: number;
      switch (op) {
        case "+": result = va + vb; break;
        case "-": result = va - vb; break;
        case "*": result = va * vb; break;
        case "/": result = Math.floor(va / vb); break;
        default: result = 0;
      }
      folded.push(`${target} = ${result}`);
      didFold = true;
    } else {
      folded.push(line);
    }
  }
  if (didFold) {
    steps.push({
      action: "Constant Folding", technique: "Constant Folding",
      explanation: "Evaluate expressions with constant operands at compile time.",
      detail: "Expressions like '2 + 3' are replaced with '5'.",
      codeBefore: [...code], codeAfter: [...folded],
    });
    code = folded;
  }

  // 2. Constant Propagation
  const constants: Record<string, string> = {};
  const propagated: string[] = [];
  let didProp = false;
  for (const line of code) {
    const constAssign = line.match(/^(\w+)\s*=\s*(\d+)$/);
    if (constAssign) {
      constants[constAssign[1]] = constAssign[2];
      propagated.push(line);
    } else {
      let newLine = line;
      for (const [varName, val] of Object.entries(constants)) {
        const re = new RegExp(`\\b${varName}\\b`, "g");
        const before = newLine;
        newLine = newLine.replace(re, (match, offset) => {
          // Don't replace if it's the LHS of assignment
          const lhsMatch = newLine.match(/^(\w+)\s*=/);
          if (lhsMatch && offset < lhsMatch[0].length) return match;
          return val;
        });
        if (before !== newLine) didProp = true;
      }
      propagated.push(newLine);
    }
  }
  if (didProp) {
    steps.push({
      action: "Constant Propagation", technique: "Constant Propagation",
      explanation: "Replace variables with their known constant values.",
      detail: "If x = 5, then uses of x in subsequent expressions become 5.",
      codeBefore: [...code], codeAfter: [...propagated],
    });
    code = propagated;
  }

  // 3. Dead Code Elimination
  const used = new Set<string>();
  for (const line of code) {
    const rhs = line.split("=")[1];
    if (rhs) {
      const vars = rhs.match(/\b[a-zA-Z]\w*\b/g) || [];
      vars.forEach((v) => used.add(v));
    }
  }
  const alive = code.filter((line) => {
    const lhs = line.match(/^(\w+)\s*=/)?.[1];
    if (!lhs) return true;
    // Keep if it's the last assignment or if it's used
    return used.has(lhs) || code.indexOf(line) === code.length - 1;
  });
  if (alive.length < code.length) {
    steps.push({
      action: "Dead Code Elimination", technique: "Dead Code Elimination",
      explanation: "Remove code whose results are never used.",
      detail: `Removed ${code.length - alive.length} dead statement(s).`,
      codeBefore: [...code], codeAfter: [...alive],
    });
    code = alive;
  }

  // 4. Common Sub-expression Elimination
  const exprMap = new Map<string, string>();
  const cseCode: string[] = [];
  let didCSE = false;
  for (const line of code) {
    const match = line.match(/^(\w+)\s*=\s*(.+)$/);
    if (match) {
      const [, target, expr] = match;
      if (exprMap.has(expr)) {
        cseCode.push(`${target} = ${exprMap.get(expr)}`);
        didCSE = true;
      } else {
        exprMap.set(expr, target);
        cseCode.push(line);
      }
    } else {
      cseCode.push(line);
    }
  }
  if (didCSE) {
    steps.push({
      action: "Common Sub-expression Elimination", technique: "CSE",
      explanation: "Reuse previously computed expressions instead of recomputing.",
      detail: "If t1 = a + b already computed, t2 = a + b becomes t2 = t1.",
      codeBefore: [...code], codeAfter: [...cseCode],
    });
  }

  if (steps.length === 0) {
    steps.push({
      action: "No optimizations applicable", technique: "None",
      explanation: "The input code is already optimal or no patterns were detected.",
      detail: "Try adding constant expressions or duplicate sub-expressions.",
      codeBefore: [...inputCode], codeAfter: [...inputCode],
    });
  }

  return steps;
}

export const TAC_EXAMPLE = "x = a + b * c - d / e";

export const OPT_EXAMPLE = [
  "t1 = 2 + 3",
  "t2 = a + b",
  "t3 = t1 * t2",
  "t4 = a + b",
  "x = t3 + t4",
];
