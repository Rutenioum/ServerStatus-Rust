import { describe, expect, it } from "vitest";
import { summarizeServers } from "./summary";

const base = {
  online4: false,
  online6: false,
  daily_network_in: 0,
  daily_network_out: 0,
  network_rx: 0,
  network_tx: 0,
};

describe("summarizeServers", () => {
  it("includes offline daily traffic while excluding offline realtime rates", () => {
    expect(
      summarizeServers([
        {
          ...base,
          online4: true,
          daily_network_in: 1_000,
          daily_network_out: 2_000,
          network_rx: 100,
          network_tx: 200,
        },
        {
          ...base,
          daily_network_in: 3_000,
          daily_network_out: 4_000,
          network_rx: 300,
          network_tx: 400,
        },
      ]),
    ).toEqual({
      online: 1,
      total: 2,
      dailyDownload: 4_000,
      dailyUpload: 6_000,
      rateDownload: 100,
      rateUpload: 200,
    });
  });
});
