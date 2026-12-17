import { makeResolver } from '@forge/resolver';
import api, { route } from '@forge/api';
import { triageIssue } from '../lib/triage.js';

async function getTriage({ context }) {
  const issueKey = context?.extension?.issue?.key;
  if (!issueKey) throw new Error('No issue key in panel context.');

  const fields = [
    'summary', 'description', 'status', 'priority', 'assignee',
    'duedate', 'labels', 'issuelinks', 'subtasks', 'updated', 'created',
  ].join(',');

  const issueRes = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=${fields}`,
  );
  if (!issueRes.ok) {
    throw new Error(`Jira issue request failed: ${issueRes.status}`);
  }
  const issue = await issueRes.json();

  // Newest first so the 50-comment cap keeps the latest discussion (the
  // unanswered-question signal depends on the truly latest comment),
  // then restore chronological order for action-item extraction.
  const commentRes = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}/comment?maxResults=50&orderBy=-created`,
  );
  const comments = commentRes.ok
    ? [...((await commentRes.json()).comments ?? [])].reverse()
    : [];

  return triageIssue(issue, comments);
}

export const handler = makeResolver({ getTriage });
