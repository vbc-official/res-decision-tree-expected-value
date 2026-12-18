import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "463",
  "slug": "res-decision-tree-expected-value",
  "title": "Quantifying Uncertain Choices with Decision Trees and Expected Value",
  "description": "Models multi-stage uncertain decisions using structured decision trees, branch probabilities, payoff matrices, Expected Value (EV), and Value of Information (VoI) calculations.",
  "category": "Research, Learning & Critical Thinking",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Decision Options",
      "detail": "The discrete choices available at the initial decision point and any downstream stages."
    },
    {
      "field": "Uncertain Events & Probabilities",
      "detail": "Key chance variables, possible states, and estimated branch probabilities."
    },
    {
      "field": "Payoffs & Costs",
      "detail": "Upfront costs, stage-gate costs, and terminal financial or utility payoffs for each path."
    },
    {
      "field": "Risk Tolerance",
      "detail": "Maximum acceptable downside loss (ruin threshold) and whether utility is linear or risk-averse."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Map Decision and Chance Nodes Chronologically",
      "actions": [
        "Lay out the sequence of decisions (squares) and uncertain events (circles) from left to right.",
        "Ensure downstream recourse decisions (e.g., pivot, abandon, scale) are included after uncertainty resolves."
      ]
    },
    {
      "stepTitle": "Assign Probabilities and Terminal Payoffs",
      "actions": [
        "Verify that probabilities at every chance node are grounded in base rates and sum exactly to 1.00.",
        "Calculate net terminal payoffs (total rewards minus all cumulative stage costs) for every leaf node."
      ]
    },
    {
      "stepTitle": "Fold Back the Tree (Expected Value)",
      "actions": [
        "Working right-to-left, compute EV at each chance node: Sum(Probability_i x Payoff_i).",
        "At each decision node, select the branch with the highest EV (or highest risk-adjusted utility)."
      ]
    },
    {
      "stepTitle": "Compute Value of Information (Optional Pilot/Test)",
      "actions": [
        "Calculate Expected Value of Perfect Information (EVPI) to bound how much any test or research could be worth.",
        "Compare imperfect pilot cost against its expected EV improvement."
      ]
    },
    {
      "stepTitle": "Run Sensitivity & Downside Stress Tests",
      "actions": [
        "Identify crossover probability thresholds where the optimal choice flips.",
        "Check worst-case paths against the organization's ruin or risk-tolerance limit."
      ]
    }
  ],
  "rules": [
    "Expected Value: EV = Sum(p_i x Payoff_i) where Sum(p_i) = 1.0.",
    "EVPI Formula: EVPI = EV(with Perfect Info) - EV(without Info); never pay more than EVPI for research or testing.",
    "Ruin Guardrail: Reject a positive-EV branch if its downside path breaches an unacceptable survival/solvency threshold."
  ],
  "pitfalls": [
    "Omitting downstream recourse options (e.g., ability to cancel a project after Phase 1), which undervalues staged bets.",
    "Letting branch probabilities sum to != 1.0 or double-counting sunk costs in forward payoffs.",
    "Relying on a single point estimate without checking which probability assumptions flip the decision."
  ],
  "checklist": [
    "Text/diagram representation of the full decision tree with nodes and probabilities.",
    "Right-to-left fold-back EV calculation table.",
    "Value of Information / pilot justification check (if applicable).",
    "Sensitivity threshold analysis and clear recommended choice."
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
