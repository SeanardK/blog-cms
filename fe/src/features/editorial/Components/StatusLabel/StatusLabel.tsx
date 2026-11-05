import { statusNames, type Status } from '../../types';

const looks: Record<Status, { text: string; dot: string }> = {
  draft: { text: 'text-muted', dot: 'rounded-full' },
  in_review: { text: 'text-review', dot: 'rounded-full bg-[linear-gradient(90deg,currentColor_50%,transparent_50%)]' },
  published: { text: 'text-ok', dot: 'rounded-full bg-current' },
  unpublished: { text: 'text-off', dot: 'rounded-xs' },
};

export function StatusLabel({ status }: { status: Status }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[13px] font-semibold whitespace-nowrap ${looks[status].text}`}>
      <span aria-hidden="true" className={`size-[9px] border-2 border-current ${looks[status].dot}`} />
      {statusNames[status]}
    </span>
  );
}
