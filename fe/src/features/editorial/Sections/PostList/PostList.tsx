import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { BaseButton, buttonClass } from '@/components/BaseButton';
import { StatusMessage } from '@/components/StatusMessage';
import { messageOf, request } from '@/lib/api';
import { timeAgo } from '@/utils/time-ago';
import { StatusLabel } from '../../Components/StatusLabel';
import type { ListSearch } from '../../search';
import { statuses, statusNames, type PostItem } from '../../types';

const limit = 20;
const tab = 'shrink-0 border-b-2 py-2.5 text-sm whitespace-nowrap';

export function PostList({ status, page = 1 }: ListSearch) {
  const query = useQuery({
    queryKey: ['posts', 'list', status ?? 'all', page],
    queryFn: () =>
      request<PostItem[]>(`/posts?limit=${limit}&page=${page}${status ? `&status=${status}` : ''}`),
    placeholderData: keepPreviousData,
  });
  const posts = query.data?.data;
  const pages = Math.max(1, Math.ceil((query.data?.meta?.total ?? 0) / limit));

  return (
    <div className="px-4 py-5 md:px-8 md:py-7">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-3xl">Posts</h1>
        <Link to="/studio/posts/new" className={buttonClass('primary')}>
          New post
        </Link>
      </div>
      <nav aria-label="Filter by status" className="flex gap-5 overflow-x-auto border-b border-line">
        {[undefined, ...statuses].map((value) => (
          <Link
            key={value ?? 'all'}
            to="/studio"
            search={value ? { status: value } : {}}
            aria-current={value === status ? 'page' : undefined}
            className={`${tab} ${value === status ? 'border-accent text-fg' : 'border-transparent text-muted'}`}
          >
            {value ? statusNames[value] : 'All'}
          </Link>
        ))}
      </nav>
      {query.isError ? (
        <StatusMessage alert title="Could not load the posts" text={messageOf(query.error)}>
          <BaseButton onClick={() => void query.refetch()}>Try again</BaseButton>
        </StatusMessage>
      ) : !posts ? (
        <p role="status" className="py-10 text-center text-muted">
          Loading posts
        </p>
      ) : !posts.length ? (
        <StatusMessage title="No posts here" text="Posts with this status show up in this list." />
      ) : (
        <ul>
          {posts.map((post) => (
            <li
              key={post.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-line py-4 text-sm lg:grid-cols-[minmax(0,1fr)_140px_130px_110px]"
            >
              <h2 className="text-xl break-words">
                <Link to="/studio/posts/$id" params={{ id: String(post.id) }} className="hover:text-accent">
                  {post.title}
                </Link>
              </h2>
              <StatusLabel status={post.status} />
              <span className="hidden truncate text-muted lg:block">{post.author.name}</span>
              <span className="hidden text-muted lg:block">{timeAgo(post.updatedAt)}</span>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between gap-3 py-5">
          {page > 1 ? (
            <Link to="/studio" search={{ status, page: page > 2 ? page - 1 : undefined }} className={buttonClass()}>
              Newer
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-muted">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link to="/studio" search={{ status, page: page + 1 }} className={buttonClass()}>
              Older
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
