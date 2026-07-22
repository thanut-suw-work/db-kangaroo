import { describe, expect, it } from "vitest";

import {
  AppHealthSchema,
  DbRawQueryRequestSchema,
  DbRawQueryResultSchema,
  allowedIpcChannels,
} from "../../src/shared/contracts/app";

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
      "db:rawQuery",
      "connections:list",
      "connections:create",
      "connections:update",
    ]);
  });

  it("accepts raw query requests and multi-statement results", () => {
    expect(DbRawQueryRequestSchema.parse({ sql: "select 1; update users set active = true;" }))
      .toMatchObject({
        sql: "select 1; update users set active = true;",
      });

    expect(
      DbRawQueryResultSchema.parse({
        sql: "select 1; update users set active = true;",
        statements: [
          {
            columns: ["?column?"],
            rows: [{ "?column?": 1 }],
            command: "SELECT",
            rowCount: 1,
          },
          {
            columns: [],
            rows: [],
            command: "UPDATE",
            rowCount: 3,
          },
        ],
      }),
    ).toMatchObject({
      statements: [{ command: "SELECT" }, { command: "UPDATE", rowCount: 3 }],
    });
  });

  it("rejects blank raw query requests", () => {
    expect(() => DbRawQueryRequestSchema.parse({ sql: "   " })).toThrow();
  });
});
