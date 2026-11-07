import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { BaseButton } from '@/components/BaseButton';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Field } from '@/components/Field';
import { ApiError, messageOf, request } from '@/lib/api';

interface Term {
  id: number;
  name: string;
  slug: string;
}

interface Props {
  title: string;
  singular: string;
  path: '/categories' | '/tags';
  removal: string;
}

const fieldError = (error: unknown) =>
  error instanceof ApiError ? (error.fields.name ?? error.message) : error ? messageOf(error) : undefined;

export function TermManager({ title, singular, path, removal }: Props) {
  const queries = useQueryClient();
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<{ id: number; name: string } | null>(null);
  const [doomed, setDoomed] = useState<Term | null>(null);
  const list = useQuery({ queryKey: ['terms', path], queryFn: async () => (await request<Term[]>(path)).data });
  const refresh = () => queries.invalidateQueries({ queryKey: ['terms'] });

  const add = useMutation({
    mutationFn: () => request(path, { method: 'POST', body: { name } }),
    onSuccess: async () => {
      setName('');
      await refresh();
    },
  });
  const rename = useMutation({
    mutationFn: (term: { id: number; name: string }) =>
      request(`${path}/${term.id}`, { method: 'PATCH', body: { name: term.name } }),
    onSuccess: async () => {
      setEditing(null);
      await refresh();
    },
  });
  const remove = useMutation({
    mutationFn: (id: number) => request(`${path}/${id}`, { method: 'DELETE' }),
    onSuccess: refresh,
    onSettled: () => setDoomed(null),
  });

  return (
    <section aria-label={title} className="grid content-start gap-3">
      <h2 className="text-2xl">{title}</h2>
      {list.isError ? (
        <div role="alert" className="grid justify-items-start gap-2">
          <p className="text-off">{messageOf(list.error)}</p>
          <BaseButton onClick={() => void list.refetch()}>Try again</BaseButton>
        </div>
      ) : !list.data ? (
        <p role="status" className="text-muted">
          Loading
        </p>
      ) : (
        <ul>
          {!list.data.length && <li className="border-b border-line py-3 text-muted">Nothing yet.</li>}
          {list.data.map((term) => (
            <li key={term.id} className="border-b border-line py-2.5">
              {editing?.id === term.id ? (
                <form
                  className="flex flex-wrap items-end gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    rename.mutate(editing);
                  }}
                >
                  <div className="grow">
                    <Field
                      label={`New name for ${term.name}`}
                      hideLabel
                      autoFocus
                      maxLength={60}
                      value={editing.name}
                      onValue={(value) => setEditing({ id: term.id, name: value })}
                      error={fieldError(rename.error)}
                    />
                  </div>
                  <BaseButton type="submit" variant="primary" disabled={rename.isPending || !editing.name.trim()}>
                    Save
                  </BaseButton>
                  <BaseButton onClick={() => setEditing(null)}>Cancel</BaseButton>
                </form>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="min-w-0 grow break-words">{term.name}</span>
                  <BaseButton
                    aria-label={`Rename ${term.name}`}
                    onClick={() => {
                      rename.reset();
                      setEditing({ id: term.id, name: term.name });
                    }}
                  >
                    Rename
                  </BaseButton>
                  <BaseButton variant="danger" aria-label={`Delete ${term.name}`} onClick={() => setDoomed(term)}>
                    Delete
                  </BaseButton>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {remove.isError && (
        <p role="alert" className="text-off">
          {messageOf(remove.error)}
        </p>
      )}
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          add.mutate();
        }}
      >
        <div className="grow">
          <Field
            label={`Add a ${singular}`}
            maxLength={60}
            value={name}
            onValue={setName}
            error={fieldError(add.error)}
          />
        </div>
        <BaseButton type="submit" disabled={add.isPending || !name.trim()}>
          Add
        </BaseButton>
      </form>
      {doomed && (
        <ConfirmDialog
          title={`Delete ${doomed.name}?`}
          message={removal}
          action="Delete"
          pending={remove.isPending}
          onClose={() => setDoomed(null)}
          onConfirm={() => remove.mutate(doomed.id)}
        />
      )}
    </section>
  );
}
