#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="463"
SKILL_SLUG="res-decision-tree-expected-value"
REPO_URL="https://github.com/vbc-official/res-decision-tree-expected-value.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Decision Options" "The discrete choices available at the initial decision point and any downstream stages."
  printf '  - %s: %s\n' "Uncertain Events & Probabilities" "Key chance variables, possible states, and estimated branch probabilities."
  printf '  - %s: %s\n' "Payoffs & Costs" "Upfront costs, stage-gate costs, and terminal financial or utility payoffs for each path."
  printf '  - %s: %s\n' "Risk Tolerance" "Maximum acceptable downside loss (ruin threshold) and whether utility is linear or risk-averse."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Text/diagram representation of the full decision tree with nodes and probabilities."
  printf '%s\n' "2. [ ] Right-to-left fold-back EV calculation table."
  printf '%s\n' "3. [ ] Value of Information / pilot justification check (if applicable)."
  printf '%s\n' "4. [ ] Sensitivity threshold analysis and clear recommended choice."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
