# Demo data — exact Jira issues to create before recording

Create these three issues on the demo/developer Jira site after install.
Expected scores assume recording within a day of creation (staleness and
due-date signals are date-sensitive; adjust due dates relative to the
recording day as noted).

## Issue A — "At risk" (open first in the video)
- Summary: `Fix checkout timeout`
- Description: `Broken sometimes.` (thin on purpose)
- Assignee: Unassigned
- Priority: Highest
- Due date: yesterday (overdue)
- Linked issue: create `Payment gateway credentials` (To Do), link type
  **is blocked by** from Issue A to it, leave it open
- Comment: `Who is picking this up?` (latest comment = unanswered question)
- Expected: score 0–15, verdict **At risk**, gaps list names unassigned,
  thin description, no acceptance criteria, blocker key, overdue,
  high-priority-unassigned, open question — each with its point deduction;
  coverage checklist mostly ✗; next best action = highest-severity gap.

## Issue B — "Ready to ship" (contrast)
- Summary: `Add CSV export to reports`
- Description: `Finance reconciles monthly accounts by hand because reports
  cannot be exported. Acceptance criteria: given a filtered report, when
  Export is clicked, then a CSV downloads with the same rows and totals.`
- Assignee: assign to the demo user
- Priority: Medium
- Due date: +10 days
- No blockers, no comments yet
- Expected: score 100, verdict **Ready to ship**, coverage all ✓,
  next best action "Context looks complete. Keep moving."

## Issue C — live action-item extraction (record the edit)
- Reuse Issue B. During recording add comment:
  `TODO: add export tests before Friday.`
- Reopen the Context Triage panel: the action item appears with author.
- Then add comment `Should empty reports export headers only?` and reopen:
  open-question signal appears (−10), showing the panel reacts to live
  context, not a hardcoded demo path.

## Recording checklist
- [ ] Browser zoom 125–150%, panel text readable at 1080p
- [ ] No real names, emails, or other tabs visible; neutral demo user name
- [ ] No third-party trademarks/music (rules §4); silent or voiceover only
- [ ] Total runtime < 5:00 (target 3:30–4:30; judges need not watch past 5)
- [ ] Show: Issue A panel → Issue B panel → live comment on B → coverage
      checklist close-up → closing line + installation/testing note
- [ ] Upload to YouTube as **Public**, title:
      `Context Triage for Jira — Codegeist 2026 demo`
- [ ] Paste the public link into the Devpost submission and re-open it in
      a private window to verify it plays without login
