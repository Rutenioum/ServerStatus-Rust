export interface TrafficHostState {
  online4: boolean;
  online6: boolean;
  si: boolean;
}

const UNITS = ["B", "K", "M", "G", "T", "P"] as const;

export function formatBytes(value: number, decimals = 2, si = false): string {
  const base = si ? 1000 : 1024;
  for (let index = UNITS.length - 1; index >= 1; index -= 1) {
    const divisor = base ** index;
    if (value >= divisor) {
      return `${(value / divisor).toFixed(decimals)}${UNITS[index]}`;
    }
  }
  return `${value.toFixed(decimals)}B`;
}

export function formatNominalCapacity(value: number, si = false): string {
  const base = si ? 1000 : 1024;
  const gib = value / base ** 3;
  const nextWholeGib = Math.ceil(gib);

  if (nextWholeGib >= 1 && (nextWholeGib - gib) / nextWholeGib <= 0.15) {
    return `${nextWholeGib}G`;
  }

  return formatBytes(value, 0, si);
}

export function formatTrafficPair(
  host: TrafficHostState,
  download: number,
  upload: number,
): [string, string] | null {
  if (!host.online4 && !host.online6) {
    return null;
  }

  return [
    formatBytes(Math.max(download, 0), 1, host.si),
    formatBytes(Math.max(upload, 0), 1, host.si),
  ];
}

const padTwoDigits = (value: number) => `${value}`.padStart(2, "0");

export function formatClock(date: Date): string {
  return `${padTwoDigits(date.getHours())}:${padTwoDigits(date.getMinutes())}:${padTwoDigits(date.getSeconds())}`;
}

export function formatDate(date: Date): string {
  return `${date.getFullYear()}/${padTwoDigits(date.getMonth() + 1)}/${padTwoDigits(date.getDate())}`;
}

export function formatTimestamp(timestampSeconds: number): string {
  const date = new Date(timestampSeconds * 1000);
  return `${date.getFullYear()}-${padTwoDigits(date.getMonth() + 1)}-${padTwoDigits(date.getDate())} ${formatClock(date)}`;
}
