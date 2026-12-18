<#
.SYNOPSIS
PowerShell runner for standalone skill repository res-decision-tree-expected-value.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/res-decision-tree-expected-value'
)

$ErrorActionPreference = 'Stop'
$SkillId = '463'
$SkillSlug = 'res-decision-tree-expected-value'
$RepoUrl = 'https://github.com/vbc-official/res-decision-tree-expected-value.git'

$RequiredInputs = @(
    @{ Field = 'Decision Options'; Detail = 'The discrete choices available at the initial decision point and any downstream stages.' },
    @{ Field = 'Uncertain Events & Probabilities'; Detail = 'Key chance variables, possible states, and estimated branch probabilities.' },
    @{ Field = 'Payoffs & Costs'; Detail = 'Upfront costs, stage-gate costs, and terminal financial or utility payoffs for each path.' },
    @{ Field = 'Risk Tolerance'; Detail = 'Maximum acceptable downside loss (ruin threshold) and whether utility is linear or risk-averse.' }
)
$Checklist = @(
    'Text/diagram representation of the full decision tree with nodes and probabilities.',
    'Right-to-left fold-back EV calculation table.',
    'Value of Information / pilot justification check (if applicable).',
    'Sensitivity threshold analysis and clear recommended choice.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Quantifying Uncertain Choices with Decision Trees and Expected Value'
            Category = 'Research, Learning & Critical Thinking'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
