import test from 'node:test';
import assert from 'node:assert/strict';
import { adfToText, extractActionItems, triageIssue } from '../src/lib/triage.js';

const adf = (text) => ({
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
});

const now = new Date('2026-12-10T00:00:00Z');

test('adfToText flattens paragraphs and mentions', () => {
  assert.equal(adfToText(adf('Hello world')), 'Hello world');
  assert.equal(adfToText(null), '');
});

test('healthy issue scores high', () => {
  const issue = {
    key: 'DEMO-1',
    fields: {
      summary: 'Ship export',
      description: adf(
        'Users need CSV export for monthly reporting so finance can reconcile accounts. ' +
          'Acceptance criteria: given a filtered list, when Export is clicked, then a CSV downloads.',
      ),
      status: { name: 'In Progress' },
      priority: { name: 'Medium' },
      assignee: { displayName: 'Sam' },
      duedate: '2026-12-20',
      updated: '2026-12-09T00:00:00Z',
      issuelinks: [],
    },
  };
  const result = triageIssue(issue, [], now);
  assert.equal(result.score, 100);
  assert.equal(result.verdict, 'Ready to ship');
});

test('blocked, unassigned, stale issue is at risk', () => {
  const issue = {
    key: 'DEMO-2',
    fields: {
      summary: 'Fix login',
      description: adf('Broken.'),
      status: { name: 'To Do' },
      priority: { name: 'Highest' },
      assignee: null,
      duedate: '2026-12-01',
      updated: '2026-11-20T00:00:00Z',
      issuelinks: [
        {
          type: { inward: 'is blocked by' },
          inwardIssue: { key: 'DEMO-9', fields: { status: { name: 'In Progress' } } },
        },
      ],
    },
  };
  const comments = [{ body: adf('Who owns this?'), author: { displayName: 'Sam' } }];
  const result = triageIssue(issue, comments, now);
  assert.equal(result.verdict, 'At risk');
  assert.deepEqual(result.blockers, [{ key: 'DEMO-9', status: 'In Progress' }]);
  assert.ok(result.signals.some((s) => s.code === 'blocked'));
  assert.ok(result.signals.some((s) => s.code === 'open-question'));
});

test('done blocker does not penalize', () => {
  const issue = {
    key: 'DEMO-3',
    fields: {
      summary: 'x',
      description: adf('A'.repeat(120) + ' Acceptance criteria: done when tests pass.'),
      status: { name: 'In Progress' },
      assignee: { displayName: 'Sam' },
      updated: '2026-12-09T00:00:00Z',
      issuelinks: [
        {
          type: { inward: 'is blocked by' },
          inwardIssue: { key: 'DEMO-8', fields: { status: { name: 'Done' } } },
        },
      ],
    },
  };
  assert.equal(triageIssue(issue, [], now).blockers.length, 0);
});

test('extracts and de-duplicates action items from comments', () => {
  const comments = [
    { body: adf('TODO: add export tests.'), author: { displayName: 'Sam' } },
    { body: adf('Please update the runbook.'), author: { displayName: 'Sam' } },
    { body: adf('TODO: add export tests.'), author: { displayName: 'Sam' } },
  ];
  const items = extractActionItems(comments);
  assert.equal(items.length, 2);
  assert.ok(items.some((i) => /export tests/i.test(i.text)));
});

test('signals carry points and coverage explains the score', () => {
  const issue = {
    key: 'DEMO-4',
    fields: {
      summary: 'Vague task',
      description: adf('Do the thing.'),
      status: { name: 'To Do' },
      priority: { name: 'Medium' },
      assignee: null,
      updated: '2026-12-09T00:00:00Z',
      issuelinks: [],
    },
  };
  const result = triageIssue(issue, [], now);
  const deducted = result.signals.reduce((sum, s) => sum + s.points, 0);
  assert.equal(result.score, Math.max(0, 100 - deducted));
  assert.equal(result.coverage.find((c) => c.label === 'Owner assigned').ok, false);
  assert.equal(result.coverage.find((c) => c.label === 'No open blockers').ok, true);
});

test('healthy issue coverage is all ok', () => {
  const issue = {
    key: 'DEMO-5',
    fields: {
      summary: 'Ship export',
      description: adf(
        'Users need CSV export for monthly reporting so finance can reconcile accounts. ' +
          'Acceptance criteria: given a filtered list, when Export is clicked, then a CSV downloads.',
      ),
      status: { name: 'In Progress' },
      priority: { name: 'Medium' },
      assignee: { displayName: 'Sam' },
      duedate: '2026-12-20',
      updated: '2026-12-09T00:00:00Z',
      issuelinks: [],
      subtasks: [{ fields: { status: { name: 'Done' } } }],
    },
  };
  const result = triageIssue(issue, [], now);
  assert.ok(result.coverage.every((c) => c.ok));
  assert.deepEqual(result.subtasks, { total: 1, open: 0 });
});

test('stale issue with no subtask completed is penalized', () => {
  const issue = {
    key: 'DEMO-6',
    fields: {
      summary: 'Big feature',
      description: adf('A'.repeat(120) + ' Acceptance criteria: done when tests pass.'),
      status: { name: 'In Progress' },
      assignee: { displayName: 'Sam' },
      updated: '2026-11-20T00:00:00Z',
      issuelinks: [],
      subtasks: [
        { fields: { status: { name: 'To Do' } } },
        { fields: { status: { name: 'To Do' } } },
      ],
    },
  };
  const result = triageIssue(issue, [], now);
  assert.ok(result.signals.some((s) => s.code === 'subtasks-not-started' && s.points === 5));
  assert.deepEqual(result.subtasks, { total: 2, open: 2 });
});

test('done issue verdict is Done with no next action', () => {
  const issue = {
    key: 'DEMO-7',
    fields: {
      summary: 'Finished',
      description: adf('A'.repeat(120) + ' Acceptance criteria: done when tests pass.'),
      status: { name: 'Done' },
      assignee: { displayName: 'Sam' },
      duedate: '2026-12-01',
      updated: '2026-11-01T00:00:00Z',
      issuelinks: [],
    },
  };
  const result = triageIssue(issue, [{ body: adf('Any follow-up?') }], now);
  assert.equal(result.verdict, 'Done');
  assert.match(result.nextAction, /No action needed/);
});

test('done issue is not penalized for missing context', () => {
  const issue = {
    key: 'DEMO-8',
    fields: {
      summary: 'Old finished task',
      description: adf('Done.'),
      status: { name: 'Done' },
      assignee: null,
      updated: '2026-11-01T00:00:00Z',
      issuelinks: [{
        type: { inward: 'is blocked by' },
        inwardIssue: { key: 'DEMO-9', fields: { status: { name: 'In Progress' } } },
      }],
    },
  };
  const result = triageIssue(issue, [], now);
  assert.equal(result.verdict, 'Done');
  assert.equal(result.signals.length, 0);
});

test('due yesterday is overdue at any time of day', () => {
  const issue = {
    key: 'DEMO-9',
    fields: {
      summary: 'Late task',
      description: adf('A'.repeat(120) + ' Acceptance criteria: done when tests pass.'),
      status: { name: 'In Progress' },
      assignee: { displayName: 'Sam' },
      duedate: '2026-12-09',
      updated: '2026-12-09T00:00:00Z',
      issuelinks: [],
    },
  };
  for (const hour of ['T00:30:00Z', 'T09:00:00Z', 'T23:30:00Z']) {
    const result = triageIssue(issue, [], new Date(`2026-12-10${hour}`));
    assert.ok(result.signals.some((s) => s.code === 'overdue'), hour);
  }
});
