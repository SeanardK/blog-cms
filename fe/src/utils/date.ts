const format = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options });

const long = format({ day: 'numeric', month: 'long', year: 'numeric' });
const short = format({ day: 'numeric', month: 'long' });
const day = format({ day: 'numeric' });
const monthYear = format({ month: 'long', year: 'numeric' });

export const longDate = (iso: string) => long.format(new Date(iso));
export const shortDate = (iso: string) => short.format(new Date(iso));
export const dayOf = (iso: string) => day.format(new Date(iso));
export const monthYearOf = (iso: string) => monthYear.format(new Date(iso));
