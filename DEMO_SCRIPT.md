# Demo video script (< 5 minutes, public YouTube)

Rules reminder: under 5 minutes, public on YouTube, show the project
functioning, no third-party trademarks/copyrighted music without permission.
Screen recording with voiceover is fine; no on-camera appearance required
by the Codegeist rules checked on 2026-12-10.

## 0:00–0:30 — Problem
"This issue looks fine in the backlog. But nobody owns it, it has no
acceptance criteria, and it's blocked by another open issue. That context
is all in Jira — nobody re-reads it. Context Triage does."

## 0:30–1:30 — At-risk issue
Open the unassigned, blocked issue. Click Context Triage.
Point at: readiness score, "At risk" verdict, blocker named by key,
context gaps list, next best action.

## 1:30–2:30 — Healthy issue
Open the assigned issue with acceptance criteria.
"Same panel, different story: high score, Ready to ship, no gaps."
Contrast makes the score credible.

## 2:30–3:30 — Action items from comments
Add comment: "TODO: add export tests before Friday."
Reopen panel; the action item appears, attributed to its author.
Mention the unanswered-question signal with a question comment.

## 3:30–4:15 — How it works / trust
"Forge issue panel plus a resolver reading the issue, links, and comments
as you, read-only scope. Deterministic rules — every deducted point names
the gap. No LLM, no external calls, data never leaves Atlassian."

## 4:15–4:45 — Close
"Context Triage: build with context, ship with confidence — starting with
knowing whether an issue is actually ready to move."
Show installation-link testing instructions slide/text briefly.

## Full voiceover (approx. 430 words ≈ 3 minutes at a calm pace)

"This issue looks fine in the backlog. But nobody owns it, the description
is two words, there are no acceptance criteria, and it is blocked by
another open issue. All of that context is already in Jira — nobody
re-reads it before standup. Context Triage does.

[Issue A] Open the issue, click Context Triage. Readiness: near zero.
Verdict: At risk. Every deduction names the exact gap and its points —
unassigned, thin description, no acceptance criteria, blocked by this
open issue, overdue, highest priority with no owner, and the latest
comment is a question nobody answered. The coverage checklist shows what
is missing at a glance, and the panel gives one next best action instead
of a wall of warnings.

[Issue B] Same panel, different story. This issue has an owner, a real
description, and acceptance criteria. Score: one hundred. Ready to ship,
every coverage check green. The contrast is the point — the score is
earned, and you can see exactly why.

[Live edit] Context changes while you watch. Add a comment — TODO: add
export tests before Friday — reopen the panel, and the action item is
extracted with its author. Ask a question nobody answers, and the
open-question signal appears immediately. This is live issue context,
not a hardcoded demo.

[How it works] Context Triage is a Forge issue panel with a hosted
resolver. It reads the issue, its links, subtasks, and comments through
the Jira REST API as the viewing user, with a single read-only scope.
Scoring is deterministic and explainable — every point deducted names
the gap, so teams fix the context instead of arguing with a number.
No LLM is called, no external service is contacted, and issue data never
leaves Atlassian.

Context Triage: build with context, ship with confidence — starting with
knowing whether an issue is actually ready to move. Installation and
testing instructions are in the submission."
