import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';

const box =
  'w-full min-w-0 rounded-control border bg-bg px-3 py-2 text-sm font-normal text-fg placeholder:text-muted disabled:opacity-60';

type Props = {
  label: string;
  error?: string;
  hideLabel?: boolean;
  value: string;
  onValue: (value: string) => void;
} & (
  | ({ multiline: true } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'>)
  | ({ multiline?: false } & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>)
);

export function Field({ label, error, hideLabel, value, onValue, className = '', multiline, ...rest }: Props) {
  const id = useId();
  const shared = {
    id,
    value,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
    className: `${box} ${error ? 'border-off' : 'border-field'} ${className}`,
  };
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-[13px] font-semibold text-muted'}>
        {label}
      </label>
      {multiline ? (
        <textarea
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          {...shared}
          onChange={(event) => onValue(event.target.value)}
        />
      ) : (
        <input
          {...(rest as InputHTMLAttributes<HTMLInputElement>)}
          {...shared}
          onChange={(event) => onValue(event.target.value)}
        />
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-[13px] text-off">
          {error}
        </p>
      )}
    </div>
  );
}
