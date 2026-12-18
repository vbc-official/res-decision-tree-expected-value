# Quantifying Uncertain Choices with Decision Trees and Expected Value (Định lượng lựa chọn bất định bằng cây quyết định và giá trị kỳ vọng)

> **Category / Danh mục:** Research, Learning & Critical Thinking | **Repository:** `vbc-official/res-decision-tree-expected-value` | **License:** MIT

- **EN:** Models multi-stage uncertain decisions using structured decision trees, branch probabilities, payoff matrices, Expected Value (EV), and Value of Information (VoI) calculations.
- **VI:** **Định lượng lựa chọn bất định bằng cây quyết định và giá trị kỳ vọng** - Mô hình hóa các quyết định đa giai đoạn chứa yếu tố bất định thông qua cây quyết định, xác suất nhánh, ma trận lợi ích, giá trị kỳ vọng EV và giá trị thông tin VoI.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Quantifying Uncertain Choices with Decision Trees and Expected Value** (**Định lượng lựa chọn bất định bằng cây quyết định và giá trị kỳ vọng**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Choosing between competing strategic options with staged investments, uncertain outcomes, and asymmetric payoffs.
- Evaluating whether to pay for a pilot, market test, or diagnostic study before committing full capital (Value of Information).
- Comparing high-risk/high-reward bets against safer incremental alternatives on an apples-to-apples basis.

**Sample Prompts (EN / VI):**
- *"Use `res-decision-tree-expected-value` to execute Quantifying Uncertain Choices with Decision Trees and Expected Value for my current project."*
- *"Áp dụng skill `res-decision-tree-expected-value` (Định lượng lựa chọn bất định bằng cây quyết định và giá trị kỳ vọng) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Quantifying Uncertain Choices with Decision Trees and Expected Value."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Explicit Structure: Separate controllable Decision Nodes (squares) from uncontrollable Chance Nodes (circles).
- MECE Branches: Every chance node's outcomes must be Mutually Exclusive and Collectively Exhaustive (probabilities summing to 1.0).
- Risk-Adjusted Realism: Compute raw Expected Value first, then evaluate downside ruin risk and utility sensitivity separately.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Decision Options** | The discrete choices available at the initial decision point and any downstream stages. |
| **Uncertain Events & Probabilities** | Key chance variables, possible states, and estimated branch probabilities. |
| **Payoffs & Costs** | Upfront costs, stage-gate costs, and terminal financial or utility payoffs for each path. |
| **Risk Tolerance** | Maximum acceptable downside loss (ruin threshold) and whether utility is linear or risk-averse. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Decision Options": "<The discrete choices available at the initial de>",
  "Uncertain Events & Probabilities": "<Key chance variables, possible states, and estim>",
  "Payoffs & Costs": "<Upfront costs, stage-gate costs, and terminal fi>",
  "Risk Tolerance": "<Maximum acceptable downside loss (ruin threshold>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Map Decision and Chance Nodes Chronologically
  - Lay out the sequence of decisions (squares) and uncertain events (circles) from left to right.
  - Ensure downstream recourse decisions (e.g., pivot, abandon, scale) are included after uncertainty resolves.

### Step 2: Assign Probabilities and Terminal Payoffs
  - Verify that probabilities at every chance node are grounded in base rates and sum exactly to 1.00.
  - Calculate net terminal payoffs (total rewards minus all cumulative stage costs) for every leaf node.

### Step 3: Fold Back the Tree (Expected Value)
  - Working right-to-left, compute EV at each chance node: Sum(Probability_i x Payoff_i).
  - At each decision node, select the branch with the highest EV (or highest risk-adjusted utility).

### Step 4: Compute Value of Information (Optional Pilot/Test)
  - Calculate Expected Value of Perfect Information (EVPI) to bound how much any test or research could be worth.
  - Compare imperfect pilot cost against its expected EV improvement.

### Step 5: Run Sensitivity & Downside Stress Tests
  - Identify crossover probability thresholds where the optimal choice flips.
  - Check worst-case paths against the organization's ruin or risk-tolerance limit.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Expected Value: EV = Sum(p_i x Payoff_i) where Sum(p_i) = 1.0.
- EVPI Formula: EVPI = EV(with Perfect Info) - EV(without Info); never pay more than EVPI for research or testing.
- Ruin Guardrail: Reject a positive-EV branch if its downside path breaches an unacceptable survival/solvency threshold.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Omitting downstream recourse options (e.g., ability to cancel a project after Phase 1), which undervalues staged bets.
- [!] Letting branch probabilities sum to != 1.0 or double-counting sunk costs in forward payoffs.
- [!] Relying on a single point estimate without checking which probability assumptions flip the decision.

### Verification Checklist
- [ ] Text/diagram representation of the full decision tree with nodes and probabilities.
- [ ] Right-to-left fold-back EV calculation table.
- [ ] Value of Information / pilot justification check (if applicable).
- [ ] Sensitivity threshold analysis and clear recommended choice.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/res-decision-tree-expected-value.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\res-decision-tree-expected-value` (Windows) or `~/.gemini/config/plugins/res-decision-tree-expected-value` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/res-decision-tree-expected-value/` into `.agents/skills/res-decision-tree-expected-value` or `.claude/skills/res-decision-tree-expected-value`.

### Repository Layout / Cấu trúc tệp
```text
res-decision-tree-expected-value/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/res-decision-tree-expected-value/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
