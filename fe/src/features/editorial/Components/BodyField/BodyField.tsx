import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Field } from '@/components/Field';
import { messageOf, request } from '@/lib/api';

interface Props {
  value: string;
  onValue: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

const tab = 'py-2.5 text-sm';
const active = 'text-fg shadow-[0_2px_0_var(--color-accent)]';

export function BodyField({ value, onValue, error, disabled }: Props) {
  const [previewing, setPreviewing] = useState(false);
  const preview = useQuery({
    queryKey: ['preview', value],
    queryFn: () => request<{ html: string }>('/posts/preview', { method: 'POST', body: { body: value } }),
    enabled: previewing,
    staleTime: Infinity,
    gcTime: 0,
  });

  return (
    <div className="grid gap-3.5">
      <div role="group" aria-label="Body view" className="flex gap-5 border-b border-line">
        {[false, true].map((mode) => (
          <button
            key={String(mode)}
            type="button"
            aria-pressed={previewing === mode}
            className={`${tab} ${previewing === mode ? active : 'text-muted'}`}
            onClick={() => setPreviewing(mode)}
          >
            {mode ? 'Preview' : 'Write'}
          </button>
        ))}
      </div>
      {!previewing ? (
        <Field
          multiline
          label="Body in Markdown"
          hideLabel
          value={value}
          onValue={onValue}
          error={error}
          disabled={disabled}
          rows={18}
          maxLength={100_000}
          className="bg-panel p-4 font-mono leading-relaxed"
        />
      ) : preview.isError ? (
        <p role="alert" className="text-off">
          {messageOf(preview.error)}
        </p>
      ) : !preview.data ? (
        <p role="status" className="text-muted">
          Preparing the preview
        </p>
      ) : (
        <div className="prose min-h-40" dangerouslySetInnerHTML={{ __html: preview.data.data.html }} />
      )}
    </div>
  );
}
