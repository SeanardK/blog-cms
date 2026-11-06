import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useBlocker } from '@tanstack/react-router';
import { useState, type ReactNode } from 'react';
import { BaseButton } from '@/components/BaseButton';
import { Field } from '@/components/Field';
import { ApiError, messageOf, request } from '@/lib/api';
import { BodyField } from '../../Components/BodyField';
import { differs, draftOf, type Draft } from '../../draft';
import type { Post, Term } from '../../types';

interface Props {
  post: Post | null;
  sections: Term[];
  tags: Term[];
  editable: boolean;
  onCreated?: (post: Post) => void;
  controls?: (dirty: boolean) => ReactNode;
}

export function PostForm({ post, sections, tags, editable, onCreated, controls }: Props) {
  const queries = useQueryClient();
  const [draft, setDraft] = useState(() => draftOf(post));
  const [saved, setSaved] = useState(() => draftOf(post));
  const dirty = editable && differs(draft, saved);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((now) => ({ ...now, [key]: value }));

  const save = useMutation({
    mutationFn: async (input: Draft) =>
      (await request<Post>(post ? `/posts/${post.id}` : '/posts', { method: post ? 'PATCH' : 'POST', body: input }))
        .data,
    onSuccess: async (result, input) => {
      setSaved(input);
      await queries.invalidateQueries({ queryKey: ['posts'] });
      if (!post) onCreated?.(result);
    },
  });
  const fields = save.error instanceof ApiError ? save.error.fields : {};

  useBlocker({
    shouldBlockFn: () => dirty && !window.confirm('Leave without saving your changes?'),
    enableBeforeUnload: () => dirty,
    disabled: !dirty,
  });

  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[minmax(0,1fr)_296px]">
      <form
        id="post-form"
        className="mx-auto grid w-full max-w-[820px] content-start gap-4 px-4 py-5 md:px-10"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate(draft);
        }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/studio" className="mr-auto text-muted hover:text-fg">
            Back to posts
          </Link>
          <p role="status" className="text-[13px] text-muted">
            {save.isPending ? 'Saving' : dirty ? 'Unsaved changes' : save.isSuccess ? 'Saved' : ''}
          </p>
          {editable && (
            <BaseButton type="submit" disabled={save.isPending || !draft.title.trim() || (!!post && !dirty)}>
              {post ? 'Save' : 'Create draft'}
            </BaseButton>
          )}
        </div>
        <h1 className="sr-only">{post ? `Editing ${post.title}` : 'New post'}</h1>
        {post?.reviewNote && (
          <p className="rounded-control border border-accent/40 bg-accent/10 px-3 py-2.5 text-sm">
            <strong>Note from the editor:</strong> {post.reviewNote}
          </p>
        )}
        {save.isError && !Object.keys(fields).length && (
          <p role="alert" className="text-off">
            {messageOf(save.error)}
          </p>
        )}
        <Field
          label="Title"
          hideLabel
          placeholder="Title"
          value={draft.title}
          onValue={(value) => set('title', value)}
          error={fields.title}
          disabled={!editable}
          maxLength={200}
          className="!rounded-none !border-x-0 !border-t-0 !px-0 font-serif !text-[32px] md:!text-[40px]"
        />
        <BodyField
          value={draft.body}
          onValue={(value) => set('body', value)}
          error={fields.body}
          disabled={!editable}
        />
      </form>
      <aside
        aria-label="Post settings"
        className="grid content-start gap-4 border-t border-line bg-panel px-5 py-5 lg:border-t-0 lg:border-l"
      >
        {controls?.(dirty)}
        <div className="grid gap-1.5">
          <label htmlFor="section" className="text-[13px] font-semibold text-muted">
            Section
          </label>
          <select
            id="section"
            value={draft.categoryId ?? ''}
            disabled={!editable}
            onChange={(event) => set('categoryId', event.target.value ? Number(event.target.value) : null)}
            className="min-h-10 rounded-control border border-field bg-bg px-2.5 text-sm disabled:opacity-60"
          >
            <option value="">No section</option>
            {sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.name}
              </option>
            ))}
          </select>
        </div>
        <fieldset disabled={!editable} className="grid gap-1.5 disabled:opacity-60">
          <legend className="mb-1.5 text-[13px] font-semibold text-muted">Tags</legend>
          {!tags.length && <p className="text-[13px] text-muted">No tags yet.</p>}
          {tags.map((tag) => (
            <label key={tag.id} className="flex min-h-6 items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-accent"
                checked={draft.tagIds.includes(tag.id)}
                onChange={(event) =>
                  set(
                    'tagIds',
                    event.target.checked ? [...draft.tagIds, tag.id] : draft.tagIds.filter((id) => id !== tag.id),
                  )
                }
              />
              {tag.name}
            </label>
          ))}
          {fields.tagIds && (
            <p role="alert" className="text-[13px] text-off">
              {fields.tagIds}
            </p>
          )}
        </fieldset>
        <Field
          label="Cover image address"
          type="url"
          form="post-form"
          placeholder="https://"
          value={draft.coverUrl}
          onValue={(value) => set('coverUrl', value)}
          error={fields.coverUrl}
          disabled={!editable}
          maxLength={500}
        />
        <Field
          multiline
          label="Summary"
          rows={3}
          placeholder="Filled from the text if left empty"
          value={draft.excerpt}
          onValue={(value) => set('excerpt', value)}
          error={fields.excerpt}
          disabled={!editable}
          maxLength={300}
        />
      </aside>
    </div>
  );
}
