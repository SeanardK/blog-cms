import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { SiteHeader } from '@/components/SiteHeader';
import { StatusMessage } from '@/components/StatusMessage';
import { listTerms } from '@/features/taxonomy';

export const Route = createFileRoute('/_site')({
  loader: () => listTerms(),
  component: SiteLayout,
  errorComponent: () => (
    <main>
      <StatusMessage alert title="The site cannot be reached right now" text="Try again in a moment.">
        <a href="/" className="text-accent underline">
          Reload
        </a>
      </StatusMessage>
    </main>
  ),
  notFoundComponent: () => (
    <StatusMessage title="That page was not found">
      <Link to="/" className="text-accent underline">
        Read the latest articles
      </Link>
    </StatusMessage>
  ),
});

function SiteLayout() {
  const { sections } = Route.useLoaderData();
  return (
    <>
      <SiteHeader sections={sections} />
      <main className="mx-auto max-w-[1120px] px-4 md:px-8">
        <Outlet />
      </main>
      <footer className="mx-auto max-w-[1120px] px-4 pt-7 pb-10 text-[13px] text-muted md:px-8">
        Margin is a demo publication. Articles marked Demo are sample content.
      </footer>
    </>
  );
}
