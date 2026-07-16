import { app } from "electron";

import type { AppHealth } from "../../shared/contracts/app";

export class AppService {
  public getHealth(): AppHealth {
    return {
      status: "ok",
      appName: "Local PostgreSQL Browser",
      version: app.getVersion(),
      timestamp: new Date().toISOString(),
    };
  }
}
