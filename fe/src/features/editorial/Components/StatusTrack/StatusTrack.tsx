import { statusNames, type Status } from '../../types';

const hints: Record<Status, string> = {
  draft: 'With the writer',
  in_review: 'Waiting for an editor',
  published: 'Visible to readers',
  unpublished: 'Taken off the site',
};

export function StatusTrack({ status }: { status: Status }) {
  const steps: Status[] = ['draft', 'in_review', status === 'unpublished' ? 'unpublished' : 'published'];
  const current = steps.indexOf(status);
  return (
    <ol aria-label="Progress">
      {steps.map((step, index) => (
        <li
          key={step}
          aria-current={index === current ? 'step' : undefined}
          className="relative pb-4 pl-6 text-sm not-last:after:absolute not-last:after:top-[18px] not-last:after:bottom-[-3px] not-last:after:left-[5px] not-last:after:w-px not-last:after:bg-field"
        >
          <span
            aria-hidden="true"
            className={`absolute top-[5px] left-0 size-[11px] rounded-full border-2 ${
              index === current ? 'border-accent bg-accent' : index < current ? 'border-muted bg-muted' : 'border-field'
            }`}
          />
          <span className={index === current ? 'font-semibold' : 'text-muted'}>{statusNames[step]}</span>
          <span className="block text-[13px] text-muted">{hints[step]}</span>
        </li>
      ))}
    </ol>
  );
}
