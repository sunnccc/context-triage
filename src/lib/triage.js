// Pure, deterministic triage logic. No LLM, no external calls, no Forge APIs,
// so it can be unit-tested locally with plain Node.

export function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(adfToText).filter(Boolean).join('\n');
  const parts = [];
  if (node.type === 'text' && node.text) parts.push(node.text);
  if (node.type === 'mention' && node.attrs?.text) parts.push(node.attrs.text);
  if (node.type === 'hardBreak') parts.push('\n');
  if (Array.isArray(node.content)) {
    const inner = node.content.map(adfToText).filter(Boolean).join(
      ['paragraph', 'heading', 'listItem', 'blockquote'].includes(node.type) ? '\n' : ' ',
    );
    if (inner) parts.push(inner);
  }
  return parts.join(' ').replace(/[ \t]+/g, ' ').trim();
}

const ACTION_PATTERNS = [
  /\b(?:todo|action|follow[- ]?up|next step)s?\s*[:\-]\s*(.+)/i,
  /\b(?:please|pls)\s+(.+)/i,
  /@([\w.\-]+)\s+(?:please\s+)?(.+)/i,
];

export function extractActionItems(comments = []) {
  const items = [];
  for (const comment of comments) {
    const text = adfToText(comment.body ?? comment);
    for (const line of text.split(/\n|(?<=[.!?])\s+/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      for (const pattern of ACTION_PATTERNS) {
        const match = trimmed.match(pattern);
        if (match) {
          items.push({
            text: (match[2] ?? match[1]).trim().replace(/\.$/, ''),
            author: comment.author?.displayName ?? null,
            created: comment.created ?? null,
          });
          break;
        }
      }
    }
  }
  // De-duplicate identical action text, keep the most recent mention.
  const seen = new Map();
  for (const item of items) seen.set(item.text.toLowerCase(), item);
  return [...seen.values()].slice(-5);
}

function daysBetween(fromIso, toDate) {
  if (!fromIso) return null;
  const ms = toDate.getTime() - new Date(fromIso).getTime();
  return Math.floor(ms / 86_400_000);
}

export function triageIssue(issue, comments = [], now = new Date()) {
  const f = issue?.fields ?? {};
  const description = adfToText(f.description);
  const signals = [];
  let score = 100;

  const penalize = (points, code, message) => {
    score -= points;
    signals.push({ code, message, severity: points >= 20 ? 'high' : points >= 10 ? 'medium' : 'low' });
  };

  if (!f.assignee) penalize(20, 'unassigned', 'No assignee — nobody owns the next step.');
  if (description.length < 80) {
    penalize(20, 'thin-description', 'Description is missing or too thin to act on confidently.');
  }
  if (!/acceptance criteria|definition of done|\bdone when\b|\bgiven\b.+\bwhen\b.+\bthen\b/is.test(description)) {
    penalize(15, 'no-acceptance-criteria', 'No acceptance criteria found in the description.');
  }

  const blockers = (f.issuelinks ?? [])
    .filter((link) => link.type?.inward === 'is blocked by' && link.inwardIssue)
    .map((link) => link.inwardIssue)
    .filter((linked) => !/done|closed|resolved/i.test(linked.fields?.status?.name ?? ''));
  if (blockers.length) {
    penalize(25, 'blocked', `Blocked by ${blockers.map((b) => b.key).join(', ')} (still open).`);
  }

  const staleDays = daysBetween(f.updated, now);
  const statusName = f.status?.name ?? '';
  const isDone = /done|closed|resolved/i.test(statusName);
  if (!isDone && staleDays !== null && staleDays >= 7) {
    penalize(15, 'stale', `No update in ${staleDays} days while status is "${statusName}".`);
  }

  const daysUntilDue = f.duedate
    ? Math.ceil((new Date(f.duedate).getTime() - now.getTime()) / 86_400_000)
    : null;
  if (!isDone && daysUntilDue !== null && daysUntilDue < 0) {
    penalize(20, 'overdue', `Overdue by ${Math.abs(daysUntilDue)} day(s).`);
  } else if (!isDone && daysUntilDue !== null && daysUntilDue <= 2) {
    penalize(10, 'due-soon', `Due in ${daysUntilDue} day(s).`);
  }

  const priority = f.priority?.name ?? null;
  if (!isDone && /highest|high/i.test(priority ?? '') && !f.assignee) {
    penalize(10, 'high-priority-unassigned', `${priority} priority but still unassigned.`);
  }

  const questions = comments
    .map((c) => adfToText(c.body ?? c))
    .filter((text) => text.includes('?')).length;
  if (!isDone && questions > 0 && comments.length > 0) {
    const last = comments[comments.length - 1];
    if (adfToText(last.body ?? last).includes('?')) {
      penalize(10, 'open-question', 'The latest comment asks a question with no reply yet.');
    }
  }

  score = Math.max(0, Math.min(100, score));
  const verdict = isDone
    ? 'Done'
    : score >= 80
      ? 'Ready to ship'
      : score >= 55
        ? 'Needs attention'
        : 'At risk';

  const actionItems = extractActionItems(comments);
  const nextAction = isDone
    ? 'No action needed — issue is done.'
    : signals.length
      ? signals.slice().sort((a, b) => ({ high: 0, medium: 1, low: 2 }[a.severity] - { high: 0, medium: 1, low: 2 }[b.severity]))[0].message
      : actionItems.length
        ? `Latest action item: ${actionItems[actionItems.length - 1].text}`
        : 'Context looks complete. Keep moving.';

  return {
    key: issue?.key ?? null,
    summary: f.summary ?? '',
    status: statusName,
    priority,
    assignee: f.assignee?.displayName ?? null,
    score,
    verdict,
    signals,
    blockers: blockers.map((b) => ({ key: b.key, status: b.fields?.status?.name ?? null })),
    actionItems,
    nextAction,
  };
}
