// Dates and times as they are shown, in the player's own time zone.
const show = o => ts => new Intl.DateTimeFormat('en-GB', o).format(new Date(ts)).replaceAll(' ', '\u00a0');      // kept on one line
export const date = show({ day: 'numeric', month: 'short', year: 'numeric' }), clock = show({ hour: '2-digit', minute: '2-digit' });
export const both = ts => `${date(ts)}, ${clock(ts)}`;
