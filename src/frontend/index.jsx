import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Text,
} from '@forge/react';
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
    invoke('getTriage').then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <SectionMessage appearance="error" title="Context Triage could not load">
        <Text>{error}</Text>
      </SectionMessage>
    );
  }
  if (!data) return <Spinner label="Reading issue context" />;

  return (
    <Stack space="space.200">
      <Inline space="space.100" alignBlock="center">
        <Heading as="h3">Readiness {data.score}/100</Heading>
        <Lozenge appearance={verdictAppearance[data.verdict] ?? 'default'}>
          {data.verdict}
        </Lozenge>
      </Inline>
      <Text>
        {data.key} · {data.status}
        {data.priority ? ` · ${data.priority} priority` : ''}
        {data.assignee ? ` · Owner: ${data.assignee}` : ' · Unassigned'}
      </Text>

      <SectionMessage appearance="information" title="Next best action">
        <Text>{data.nextAction}</Text>
      </SectionMessage>

      {data.signals.length > 0 && (
        <Stack space="space.100">
          <Heading as="h4">Context gaps</Heading>
          {data.signals.map((signal) => (
            <Inline key={signal.code} space="space.100" alignBlock="center">
              <Lozenge appearance={signal.severity === 'high' ? 'removed' : 'moved'}>
                {signal.severity}
              </Lozenge>
              <Text>
                {signal.message} (−{signal.points})
              </Text>
            </Inline>
          ))}
        </Stack>
      )}

      {data.coverage?.length > 0 && (
        <Stack space="space.100">
          <Heading as="h4">Context coverage</Heading>
          {data.coverage.map((item) => (
            <Text key={item.label}>
              {item.ok ? '✓' : '✗'} {item.label}
            </Text>
          ))}
        </Stack>
      )}

      {data.actionItems.length > 0 && (
        <Stack space="space.100">
          <Heading as="h4">Action items found in comments</Heading>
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
