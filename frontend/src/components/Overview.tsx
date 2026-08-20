import { useEffect, useMemo, useState } from "react";
import type { HostStat } from "../types";
import { formatBytes, formatClock } from "../utils/format";
import { summarizeServers } from "../utils/summary";

function OverviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 bg-slate-50 px-3 py-2 text-center dark:bg-slate-700">
      <div className="text-xs text-slate-500 dark:text-slate-300">{label}</div>
      <div className="mt-1 whitespace-nowrap font-mono text-xs font-semibold text-indigo-800 dark:text-white sm:text-sm md:text-base">{value}</div>
    </div>
  );
}

export function Overview({ servers }: { servers: HostStat[] }) {
  const [now, setNow] = useState(() => new Date());
  const summary = useMemo(() => summarizeServers(servers), [servers]);
  const si = servers[0]?.si ?? false;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mx-2 mb-3 grid grid-cols-2 gap-px overflow-hidden rounded-md bg-indigo-100 p-px shadow-sm dark:bg-slate-500 md:grid-cols-4">
      <OverviewItem label="当前时间" value={formatClock(now)} />
      <OverviewItem label="当前在线" value={`${summary.online} / ${summary.total}`} />
      <OverviewItem
        label="今日流量"
        value={`↑ ${formatBytes(summary.dailyUpload, 1, si)} / ↓ ${formatBytes(summary.dailyDownload, 1, si)}`}
      />
      <OverviewItem
        label="网络速率"
        value={`↑ ${formatBytes(summary.rateUpload, 1, si)} / ↓ ${formatBytes(summary.rateDownload, 1, si)}`}
      />
    </div>
  );
}
