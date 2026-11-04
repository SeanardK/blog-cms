import type { ButtonHTMLAttributes } from 'react';

const variants = {
  default: 'border-line bg-panel text-fg hover:bg-raise',
  primary: 'border-accent bg-accent text-on-accent hover:brightness-110',
  danger: 'border-off/50 bg-transparent text-off hover:bg-off/10',
};

export const buttonClass = (variant: keyof typeof variants = 'default') =>
  `inline-flex min-h-10 items-center justify-center gap-2 rounded-control border px-3.5 text-sm font-semibold disabled:opacity-50 ${variants[variant]}`;

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
}

export function BaseButton({ variant, className = '', type = 'button', ...rest }: Props) {
  return <button type={type} className={`${buttonClass(variant)} ${className}`} {...rest} />;
}
