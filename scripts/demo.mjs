// One-command quantified demo of the exact scoring logic the Forge panel
// runs. No Atlassian account needed:  npm run demo
import { triageIssue } from '../src/lib/triage.js';

const now = new Date('2026-12-19T09:00:00Z');
const adf = (text) => ({
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
});

const scenarios = [
  {
    name: 'A. At-risk issue (unassigned, blocked, overdue, open question)',
    issue: {
      key: 'DEMO-1',
      fields: {
        summary: 'Fix checkout timeout',
        description: adf('Broken sometimes.'),
        status: { name: 'To Do' },
        priority: { name: 'Highest' },
        assignee: null,
        duedate: '2026-12-18',
        updated: '2026-12-18T09:00:00Z',
        issuelinks: [
          {
            type: { inward: 'is blocked by' },
            inwardIssue: { key: 'DEMO-2', fields: { status: { name: 'To Do' } } },
          },
        ],
        subtasks: [],
      },
    },
    comments: [{ body: adf('Who is picking this up?'), author: { displayName: 'Demo User' } }],
  },
  {
    name: 'B. Ready issue (owner, detailed description, acceptance criteria)',
    issue: {
      key: 'DEMO-3',
      fields: {
        summary: 'Add CSV export to reports',
        description: adf(
          'Finance reconciles monthly accounts by hand because reports cannot be exported. ' +
            'Acceptance criteria: given a filtered report, when Export is clicked, then a CSV ' +
            'downloads with the same rows and totals.',
        ),
        status: { name: 'In Progress' },
        priority: { name: 'Medium' },
        assignee: { displayName: 'Demo User' },
        duedate: '2026-12-29',
        updated: '2026-12-19T08:00:00Z',
        issuelinks: [],
        subtasks: [],
      },
    },
    comments: [],
  },
  {
    name: 'C. Same ready issue after a live TODO comment and an open question',
    issue: {
      key: 'DEMO-3',
      fields: {
        summary: 'Add CSV export to reports',
        description: adf(
          'Finance reconciles monthly accounts by hand because reports cannot be exported. ' +
            'Acceptance criteria: given a filtered report, when Export is clicked, then a CSV ' +
            'downloads with the same rows and totals.',
        ),
        status: { name: 'In Progress' },
        priority: { name: 'Medium' },
        assignee: { displayName: 'Demo User' },
        duedate: '2026-12-29',
        updated: '2026-12-19T08:30:00Z',
        issuelinks: [],
        subtasks: [],
      },
    },
    comments: [
      { body: adf('TODO: add export tests before Friday.'), author: { displayName: 'Demo User' } },
      { body: adf('Should empty reports export headers only?'), author: { displayName: 'Demo User' } },
    ],
  },
];

for (const s of scenarios) {
  const r = triageIssue(s.issue, s.comments, now);
  console.log(`\n${s.name}`);
  console.log(`  ${r.key} readiness ${r.score}/100 — ${r.verdict}`);
  for (const sig of r.signals) console.log(`  gap (-${sig.points}): ${sig.message}`);
  console.log(`  coverage: ${r.coverage.filter((c) => c.ok).length}/${r.coverage.length} checks pass`);
  for (const a of r.actionItems) console.log(`  action item: ${a.text} (from ${a.author})`);
  console.log(`  next best action: ${r.nextAction}`);
}

// Throughput check: scoring is pure and synchronous, so a sprint-sized
// batch is effectively instant and never calls an external service.
const batch = Array.from({ length: 1000 }, (_, i) => ({
  ...scenarios[i % scenarios.length].issue,
  key: `DEMO-${i}`,
}));
const t0 = performance.now();
for (const issue of batch) triageIssue(issue, scenarios[0].comments, now);
console.log(`\nScored 1,000 issues in ${(performance.now() - t0).toFixed(1)} ms (local, deterministic, no external calls).`);
