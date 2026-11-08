import { Link } from '@tanstack/react-router';
import { BrandMark } from '@/components/BrandMark';

const item = 'inline-block border-b-2 border-transparent py-1 whitespace-nowrap text-muted hover:text-fg';
const active = { className: '!border-accent !text-fg' };

export function SiteHeader({ sections }: { sections: { name: string; slug: string }[] }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3.5 md:px-8">
        <Link to="/" className="mr-auto" aria-label="Margin, home">
          <BrandMark />
        </Link>
        <nav aria-label="Sections" className="flex max-w-full gap-5 overflow-x-auto text-sm">
          <Link to="/" activeOptions={{ exact: true }} activeProps={active} className={item}>
            Latest
          </Link>
          {sections.map((section) => (
            <Link
              key={section.slug}
              to="/sections/$slug"
              params={{ slug: section.slug }}
              activeProps={active}
              className={item}
            >
              {section.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
