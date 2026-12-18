import { invoke } from '@forge/bridge';

const root = document.getElementById('root');
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

root.innerHTML = '<p>Reading issue context…</p>';

invoke('getTriage')
  .then((data) => {
    const gaps = data.signals.length
      ? `<h4>Context gaps</h4><ul>${data.signals
          .map((s) => `<li>[${esc(s.severity)}] ${esc(s.message)} (−${s.points})</li>`)
          .join('')}</ul>`
      : '';
    const coverage = data.coverage?.length
      ? `<h4>Context coverage</h4><ul>${data.coverage
          .map((c) => `<li>${c.ok ? '✓' : '✗'} ${esc(c.label)}</li>`)
          .join('')}</ul>`
      : '';
    const actions = data.actionItems.length
      ? `<h4>Action items found in comments</h4><ul>${data.actionItems
          .map((a) => `<li>${esc(a.text)}${a.author ? ` (from ${esc(a.author)})` : ''}</li>`)
          .join('')}</ul>`
      : '';
    root.innerHTML = `
      <h3>Readiness ${data.score}/100 — ${esc(data.verdict)}</h3>
      <p>${esc(data.key)} · ${esc(data.status)}${data.priority ? ` · ${esc(data.priority)} priority` : ''}${data.assignee ? ` · Owner: ${esc(data.assignee)}` : ' · Unassigned'}</p>
      <p><strong>Next best action:</strong> ${esc(data.nextAction)}</p>
      ${gaps}${coverage}${actions}
      <p><small>Deterministic checks over this issue, its links, and its comments. No LLM and no external service is called.</small></p>`;
  })
  .catch((e) => {
    root.innerHTML = `<p>Context Triage could not load.</p><p>${esc(e.message ?? e)}</p>`;
  });
