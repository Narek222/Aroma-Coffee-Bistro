export function formatAmd(value: number) {
  return `${new Intl.NumberFormat("en-US").format(value)} ֏`;
}

export function formatOrderCode(number: number) {
  return `#A-${number}`;
}

export function formatClock(timestamp: number) {
  return new Intl.DateTimeFormat("hy-AM", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(timestamp);
}

export function timeAgo(timestamp: number, now = Date.now()) {
  const seconds = Math.max(0, Math.floor((now - timestamp) / 1000));
  if (seconds < 60) return "հենց նոր";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} րոպե առաջ`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ժամ առաջ`;
  const days = Math.floor(hours / 24);
  return `${days} օր առաջ`;
}

export function isToday(timestamp: number, now = Date.now()) {
  const date = new Date(timestamp);
  const today = new Date(now);
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
}

export function pluralizeItems(count: number) {
  return `${count} ապրանք`;
}
