import { describe, expect, it } from "vitest";

import { AppHealthSchema, allowedIpcChannels } from "../../src/shared/contracts/app";

describe("app IPC contract", () => {
  it("accepts a valid health response", () => {
    expect(
      AppHealthSchema.parse({
        status: "ok",
        appName: "Local PostgreSQL Browser",
        version: "0.1.0",
        timestamp: "2026-07-16T00:00:00.000Z",
      }),
    ).toMatchObject({ status: "ok" });
  });

  it("only exposes explicit foundation channels", () => {
    expect(allowedIpcChannels).toEqual([
      "app:health",
      "db:testConnection",
      "db:browse",
      "db:easyQuery",
      "db:executeQuery",
      "connections:list",
      "connections:create",
      "connections:update",
    ]);
  });
});
