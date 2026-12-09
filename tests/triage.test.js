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
      assignee: { displayName: 'Joy' },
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
      assignee: { displayName: 'Joy' },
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
    { body: adf('Please update the runbook.'), author: { displayName: 'Joy' } },
    { body: adf('TODO: add export tests.'), author: { displayName: 'Sam' } },
  ];
  const items = extractActionItems(comments);
  assert.equal(items.length, 2);
  assert.ok(items.some((i) => /export tests/i.test(i.text)));
});
