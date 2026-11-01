export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-serif text-[27px] italic ${className}`}>
      <span aria-hidden="true" className="h-6 w-[3px] bg-accent" />
      Margin
    </span>
  );
}
