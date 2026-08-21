import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ServerTable } from "./ServerTable";
import type { StatsResponse } from "../types";

const stats: StatsResponse = {
  updated: 1_786_608_000,
  servers: [
    {
      name: "jp01",
      alias: "JP-01",
      type: "KVM",
      location: "jp",
      notify: true,
      vnstat: true,
      online4: true,
      online6: true,
      uptime: "10 天",
      load_1: 0.12,
      load_5: 0.18,
      load_15: 0.2,
      ping_10010: 0,
      ping_189: 1,
      ping_10086: 2,
      time_10010: 45,
      time_189: 50,
      time_10086: 55,
      tcp_count: 10,
      udp_count: 3,
      process_count: 90,
      thread_count: 150,
      network_rx: 2_048,
      network_tx: 1_024,
      network_in: 10_000_000,
      network_out: 5_000_000,
      last_network_in: 7_000_000,
      last_network_out: 4_000_000,
      daily_network_in: 500_000,
      daily_network_out: 200_000,
      cpu: 20,
      memory_total: 1_048_576,
      memory_used: 524_288,
      swap_total: 0,
      swap_used: 0,
      hdd_total: 20_000,
      hdd_used: 10_000,
      labels: "os=ubuntu;spec=2C2G",
      custom: "",
      gid: "",
      weight: 0,
      latest_ts: 1_786_608_000,
      si: false,
    },
  ],
};

describe("ServerTable", () => {
  it("places daily traffic before monthly traffic", () => {
    const html = renderToStaticMarkup(<ServerTable stats={stats} />);
    expect(html).toContain("日流量 ↓|↑");
    expect(html.indexOf("日流量 ↓|↑")).toBeLessThan(html.indexOf("月流量 ↓|↑"));
  });

  it("keeps cumulative traffic out of the table header and in node details", () => {
    const html = renderToStaticMarkup(<ServerTable stats={stats} />);
    expect(html).not.toContain("总流量 ↓|↑");
    expect(html).toContain("日流量:");
    expect(html).toContain("月流量:");
    expect(html).toContain("累计总流量:");
    expect(html).toContain("↑ 4.8M");
    expect(html).toContain("↓ 9.5M");
  });

  it("keeps server rows and expanded details readable at desktop font sizes", () => {
    const html = renderToStaticMarkup(<ServerTable stats={stats} />);
    expect(html).toContain('id="r-0" class="mx-auto items-stretch gap-x-4 pl-2 text-[11px] leading-5 md:text-sm lg:text-base');
    expect(html).toContain('id="r-0-expand" class="mx-auto items-stretch gap-x-4 pl-2 text-[11px] leading-5 md:text-sm lg:text-base');
    expect(html).toContain("grid w-11/12 grid-cols-12 items-center gap-x-1 gap-y-1");
  });

  it("shows actual runtime hardware values and boot date instead of the dynamic group id", () => {
    const bootTime = Math.floor(new Date(2026, 7, 20, 8, 0, 0).getTime() / 1000);
    const detailedStats = {
      ...stats,
      servers: [
        {
          ...stats.servers[0],
          labels: "os=ubuntu",
          gid: "g2",
          cpu_num: 2,
          boot_time: bootTime,
          memory_total: 1.93 * 1024 * 1024,
          hdd_total: 48.65 * 1024,
        },
      ],
    };

    const html = renderToStaticMarkup(<ServerTable stats={detailedStats} />);
    expect(html).toContain("2C/1.93G/48.65G");
    expect(html).toContain("1.93G");
    expect(html).toContain("2026/08/20");
    expect(html).not.toContain(">g2<");
  });

  it("preserves configured spec and due-date labels and uses the original colored icons", () => {
    const labeledStats = {
      ...stats,
      servers: [
        {
          ...stats.servers[0],
          labels: "os=ubuntu;spec=1C/2G/20G;ndd=2027/03/05",
          cpu_num: 8,
          memory_total: 8 * 1024 * 1024,
          hdd_total: 80 * 1024,
        },
      ],
    };

    const html = renderToStaticMarkup(<ServerTable stats={labeledStats} />);
    expect(html).toContain("1C/2G/20G");
    expect(html).toContain("2027/03/05");
    expect(html).not.toContain("8C/8G/80G");
    expect(html).toContain("#FF9800");
    expect(html).toContain("#4CAF50");
    expect(html).toContain("#F44336");
    expect(html).toContain("#CFD8DC");
  });
});
