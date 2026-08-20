import type { HostStat } from "../types";

type SummaryHost = Pick<
  HostStat,
  | "online4"
  | "online6"
  | "daily_network_in"
  | "daily_network_out"
  | "network_rx"
  | "network_tx"
>;

export interface ServerSummary {
  online: number;
  total: number;
  dailyDownload: number;
  dailyUpload: number;
  rateDownload: number;
  rateUpload: number;
}

export function summarizeServers(servers: SummaryHost[]): ServerSummary {
  return servers.reduce<ServerSummary>(
    (summary, host) => {
      const online = host.online4 || host.online6;
      summary.total += 1;
      summary.online += online ? 1 : 0;
      summary.dailyDownload += Math.max(host.daily_network_in, 0);
      summary.dailyUpload += Math.max(host.daily_network_out, 0);

      if (online) {
        summary.rateDownload += Math.max(host.network_rx, 0);
        summary.rateUpload += Math.max(host.network_tx, 0);
      }

      return summary;
    },
    {
      online: 0,
      total: 0,
      dailyDownload: 0,
      dailyUpload: 0,
      rateDownload: 0,
      rateUpload: 0,
    },
  );
}
