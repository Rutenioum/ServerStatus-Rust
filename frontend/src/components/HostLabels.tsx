import type { HostStat } from "../types";
import { formatDate, formatNominalCapacity } from "../utils/format";

const OS_FILES: Record<string, string> = {
  centos: "centos.svg",
  debian: "debian.svg",
  ubuntu: "ubuntu.svg",
  freebsd: "freebsd.svg",
  pi: "raspberry.svg",
  arch: "archlinux.svg",
  macos: "macos.svg",
  windows: "window.svg",
  android: "android.svg",
  linux: "linux.svg",
  alpine: "linux.svg",
};

function parseLabels(labels: string): Map<string, string> {
  const parsed = new Map<string, string>();
  for (const item of labels.split(";")) {
    if (!item) continue;
    const separator = item.indexOf("=");
    if (separator <= 0) continue;
    parsed.set(item.slice(0, separator), item.slice(separator + 1));
  }
  return parsed;
}

function ChipIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#FF9800" d="M44,18v-4H34V4h-4v10h-4V4h-4v10h-4V4h-4v10H4v4h10v4H4v4h10v4H4v4h10v10h4V34h4v10h4V34h4v10h4V34h10v-4H34v-4h10v-4H34v-4H44z" />
      <path fill="#4CAF50" d="M8,12v24c0,2.2,1.8,4,4,4h24c2.2,0,4-1.8,4-4V12c0-2.2-1.8-4-4-4H12C9.8,8,8,9.8,8,12z" />
      <path fill="#37474F" d="M31,31H17c-1.1,0-2-0.9-2-2V19c0-1.1,0.9-2,2-2h14c1.1,0,2,0.9,2,2v10C33,30.1,32.1,31,31,31z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#CFD8DC" d="M5,38V14h38v24c0,2.2-1.8,4-4,4H9C6.8,42,5,40.2,5,38z" />
      <path fill="#F44336" d="M43,10v6H5v-6c0-2.2,1.8-4,4-4h30C41.2,6,43,7.8,43,10z" />
      <g fill="#B71C1C">
        <circle cx="33" cy="10" r="3" />
        <circle cx="15" cy="10" r="3" />
      </g>
      <g fill="#B0BEC5">
        <path d="M33,3c-1.1,0-2,0.9-2,2v5c0,1.1,0.9,2,2,2s2-0.9,2-2V5C35,3.9,34.1,3,33,3z" />
        <path d="M15,3c-1.1,0-2,0.9-2,2v5c0,1.1,0.9,2,2,2s2-0.9,2-2V5C17,3.9,16.1,3,15,3z" />
      </g>
      <g fill="#90A4AE">
        <rect x="13" y="20" width="4" height="4" /><rect x="19" y="20" width="4" height="4" /><rect x="25" y="20" width="4" height="4" /><rect x="31" y="20" width="4" height="4" />
        <rect x="13" y="26" width="4" height="4" /><rect x="19" y="26" width="4" height="4" /><rect x="25" y="26" width="4" height="4" /><rect x="31" y="26" width="4" height="4" />
        <rect x="13" y="32" width="4" height="4" /><rect x="19" y="32" width="4" height="4" /><rect x="25" y="32" width="4" height="4" /><rect x="31" y="32" width="4" height="4" />
      </g>
    </svg>
  );
}

export function HostLabels({ host }: { host: HostStat }) {
  const labels = parseLabels(host.labels ?? "");
  const os = labels.get("os") ?? "";
  const osFile = OS_FILES[os] ?? OS_FILES.linux;
  const runtimeSpec = host.cpu_num && host.cpu_num > 0
    ? `${host.cpu_num}C/${formatNominalCapacity(1024 * host.memory_total, host.si)}/${formatNominalCapacity(host.hdd_total * (host.si ? 1_000_000 : 1_048_576), host.si)}`
    : "";
  const spec = labels.get("spec") ?? runtimeSpec;
  const runtimeDate = host.boot_time && host.boot_time > 0
    ? formatDate(new Date(host.boot_time * 1000))
    : "";
  const date = labels.get("ndd") ?? runtimeDate;

  return (
    <div className="flex items-center justify-center space-x-1">
      {os && <img className="h-5 w-5 rounded" src={`static/os/${osFile}`} alt={os} />}
      {spec && (
        <>
          <ChipIcon />
          <span>{spec}</span>
        </>
      )}
      {date && (
        <>
          <CalendarIcon />
          <span>{date}</span>
        </>
      )}
    </div>
  );
}
