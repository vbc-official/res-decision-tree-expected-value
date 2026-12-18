#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function renderFullPlaybook(payload) {
  const val = validateInput(payload || {});
  const out = [
    `# Playbook: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `Ready: ${val.ready} (${val.readinessPercent}%)`,
    "",
    "## Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((s, i) => {
    out.push(`${i + 1}. ${s.stepTitle}`);
    s.actions.forEach((a) => out.push(`   - ${a}`));
  });
  out.push("", "## Rules");
  SKILL_SPEC.rules.forEach((r) => out.push(`- ${r}`));
  return out.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
