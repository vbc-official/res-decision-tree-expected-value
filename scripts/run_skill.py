#!/usr/bin/env python3
"""Python runner and input validator for res-decision-tree-expected-value."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
