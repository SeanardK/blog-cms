import { Link } from '@tanstack/react-router';

const style = 'rounded-control border border-line px-3.5 py-2 text-sm font-semibold hover:bg-panel';

export function Pager({ page, pages }: { page: number; pages: number }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3 py-6">
      {page > 1 ? (
        <Link to="." search={{ page: page > 2 ? page - 1 : undefined }} className={style}>
          Newer
        </Link>
      ) : (
        <span />
      )}
      <span className="text-sm text-muted">
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link to="." search={{ page: page + 1 }} className={style}>
          Older
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
