import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Lozenge, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const verdictAppearance = {
  'Ready to ship': 'success',
  'Needs attention': 'moved',
  'At risk': 'removed',
  Done: 'default',
};

const App = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    invoke('getTriage')
      .then(setData)
      .catch((e) => setError(e.message ?? String(e)));
  }, []);

  if (error) {
    return (
      <Stack space="space.100">
        <Text>Context Triage could not load.</Text>
        <Text>{error}</Text>
      </Stack>
    );
  }
  if (!data) return <Text>Reading issue context…</Text>;

  return (
    <Stack space="space.200">
      <Text>
        Readiness {data.score}/100{' '}
        <Lozenge appearance={verdictAppearance[data.verdict] ?? 'default'}>
          {data.verdict}
        </Lozenge>
      </Text>
      <Text>
        {data.key} · {data.status}
        {data.priority ? ` · ${data.priority} priority` : ''}
        {data.assignee ? ` · Owner: ${data.assignee}` : ' · Unassigned'}
      </Text>
      <Text>Next best action: {data.nextAction}</Text>

      {data.signals.length > 0 && (
        <Stack space="space.100">
          <Text>Context gaps</Text>
          {data.signals.map((signal) => (
            <Text key={signal.code}>
              [{signal.severity}] {signal.message} (−{signal.points})
            </Text>
          ))}
        </Stack>
      )}

      {data.coverage?.length > 0 && (
        <Stack space="space.100">
          <Text>Context coverage</Text>
          {data.coverage.map((item) => (
            <Text key={item.label}>
              {item.ok ? '✓' : '✗'} {item.label}
            </Text>
          ))}
        </Stack>
      )}

      {data.actionItems.length > 0 && (
        <Stack space="space.100">
          <Text>Action items found in comments</Text>
          {data.actionItems.map((item, index) => (
            <Text key={`${item.text}-${index}`}>
              • {item.text}
              {item.author ? ` (from ${item.author})` : ''}
            </Text>
          ))}
        </Stack>
      )}

      <Text>
        Deterministic checks over this issue, its links, and its comments.
        No LLM and no external service is called.
      </Text>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
