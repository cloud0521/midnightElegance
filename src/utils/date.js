export const dateLabel = (value, options = { dateStyle: 'long' }) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', ...options }).format(new Date(value));
