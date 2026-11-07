import { createFileRoute } from '@tanstack/react-router';
import { StatusMessage } from '@/components/StatusMessage';
import { isEditor, useAccount } from '@/features/auth';
import { TermManager } from '@/features/taxonomy';

export const Route = createFileRoute('/studio/terms')({ component: Page });

function Page() {
  const account = useAccount();
  if (!isEditor(account)) return <StatusMessage title="Only editors manage sections and tags" />;
  return (
    <div className="px-4 py-5 md:px-8 md:py-7">
      <h1 className="mb-6 text-3xl">Sections and tags</h1>
      <div className="grid max-w-4xl gap-10 lg:grid-cols-2">
        <TermManager
          title="Sections"
          singular="section"
          path="/categories"
          removal="Its posts stay, without a section."
        />
        <TermManager title="Tags" singular="tag" path="/tags" removal="Posts lose this tag." />
      </div>
    </div>
  );
}
