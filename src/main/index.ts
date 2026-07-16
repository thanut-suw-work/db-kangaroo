import { BrowserWindow, app } from "electron";
import started from "electron-squirrel-startup";

import { registerIpcHandlers } from "./ipc/register-ipc-handlers";
import { logger } from "./logging/logger";
import { AppService } from "./services/app.service";
import { ConnectionStoreService } from "./services/connection-store.service";
import { DbService } from "./services/db.service";
import { createMainWindow } from "./window";

if (started) {
  app.quit();
}

const appService = new AppService();
const dbService = new DbService();

app.on("ready", () => {
  const connectionStore = new ConnectionStoreService(app.getPath("userData"));

  registerIpcHandlers(appService, dbService, connectionStore);
  createMainWindow();
  logger.info("Application started");
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
});
