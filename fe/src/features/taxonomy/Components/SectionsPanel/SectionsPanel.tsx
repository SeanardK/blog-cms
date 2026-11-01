import { Link } from '@tanstack/react-router';
import type { Section, Tag } from '../../types';

export function SectionsPanel({ sections, tags }: { sections: Section[]; tags: Tag[] }) {
  return (
    <aside aria-label="Sections and tags">
      <h2 className="mb-3 text-lg">Sections</h2>
      <ul>
        {sections.map((section) => (
          <li key={section.slug} className="border-b border-line">
            <Link
              to="/sections/$slug"
              params={{ slug: section.slug }}
              className="flex justify-between gap-3 py-2.5 text-sm hover:text-accent"
            >
              <span>{section.name}</span>
              <span className="text-muted">{section.articles}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ul className="mt-5 flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <li key={tag.slug}>
            <Link
              to="/tags/$slug"
              params={{ slug: tag.slug }}
              className="inline-block rounded-md border border-line px-2.5 py-1 text-[13px] text-muted hover:text-fg"
            >
              {tag.name}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
