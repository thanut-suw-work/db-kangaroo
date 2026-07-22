import { ipcMain } from "electron";

import {
  AppHealthSchema,
  DbBrowseResultSchema,
  DbConnectionConfigSchema,
  DbConnectionTestResultSchema,
  DbEasyQueryRequestSchema,
  DbEasyQueryResultSchema,
  DbRawQueryRequestSchema,
  DbRawQueryResultSchema,
  SavedConnectionSchema,
  SavedConnectionsSchema,
  UpdateConnectionRequestSchema,
  allowedIpcChannels,
} from "../../shared/contracts/app";
import { logger } from "../logging/logger";
import type { AppService } from "../services/app.service";
import type { ConnectionStoreService } from "../services/connection-store.service";
import type { DbService } from "../services/db.service";

export function registerIpcHandlers(
  appService: AppService,
  dbService: DbService,
  connectionStore: ConnectionStoreService,
): void {
  const allowed = new Set<string>(allowedIpcChannels);

  ipcMain.handle("app:health", (event) => {
    if (!allowed.has("app:health")) {
      throw new Error("IPC channel is not allowed.");
    }

    logger.info("IPC request handled", {
      channel: "app:health",
      frameUrl: event.senderFrame.url,
    });

    return AppHealthSchema.parse(appService.getHealth());
  });

  ipcMain.handle("db:testConnection", async (event, rawConfig: unknown) => {
    if (!allowed.has("db:testConnection")) {
      throw new Error("IPC channel is not allowed.");
    }

    logger.info("IPC request handled", {
      channel: "db:testConnection",
      frameUrl: event.senderFrame.url,
    });

    const config = DbConnectionConfigSchema.parse(rawConfig);
    const result = await dbService.testConnection(config);

    return DbConnectionTestResultSchema.parse(result);
  });

  ipcMain.handle("db:browse", async (event, rawConfig: unknown) => {
    if (!allowed.has("db:browse")) {
      throw new Error("IPC channel is not allowed.");
    }

    logger.info("IPC request handled", {
      channel: "db:browse",
      frameUrl: event.senderFrame.url,
    });

    const config = DbConnectionConfigSchema.parse(rawConfig);
    const result = await dbService.browse(config);

    return DbBrowseResultSchema.parse(result);
  });

  ipcMain.handle("db:easyQuery", async (event, rawConfig: unknown, rawRequest: unknown) => {
    if (!allowed.has("db:easyQuery")) {
      throw new Error("IPC channel is not allowed.");
    }

    logger.info("IPC request handled", {
      channel: "db:easyQuery",
      frameUrl: event.senderFrame.url,
    });

    const config = DbConnectionConfigSchema.parse(rawConfig);
    const request = DbEasyQueryRequestSchema.parse(rawRequest);
    const result = await dbService.easyQuery(config, request);

    return DbEasyQueryResultSchema.parse(result);
  });

  ipcMain.handle("db:rawQuery", async (event, rawConfig: unknown, rawRequest: unknown) => {
    if (!allowed.has("db:rawQuery")) {
      throw new Error("IPC channel is not allowed.");
    }

    logger.info("IPC request handled", {
      channel: "db:rawQuery",
      frameUrl: event.senderFrame.url,
    });

    const config = DbConnectionConfigSchema.parse(rawConfig);
    const request = DbRawQueryRequestSchema.parse(rawRequest);
    const result = await dbService.rawQuery(config, request);

    return DbRawQueryResultSchema.parse(result);
  });

  ipcMain.handle("connections:list", (event) => {
    if (!allowed.has("connections:list")) {
      throw new Error("IPC channel is not allowed.");
    }

    logger.info("IPC request handled", {
      channel: "connections:list",
      frameUrl: event.senderFrame.url,
    });

    return SavedConnectionsSchema.parse(connectionStore.listConnections());
  });

  ipcMain.handle("connections:create", (event, rawConfig: unknown) => {
    if (!allowed.has("connections:create")) {
      throw new Error("IPC channel is not allowed.");
    }

    logger.info("IPC request handled", {
      channel: "connections:create",
      frameUrl: event.senderFrame.url,
    });

    const config = DbConnectionConfigSchema.parse(rawConfig);
    const connection = connectionStore.createConnection(config);

    return SavedConnectionSchema.parse(connection);
  });

  ipcMain.handle("connections:update", (event, rawRequest: unknown) => {
    if (!allowed.has("connections:update")) {
      throw new Error("IPC channel is not allowed.");
    }

    logger.info("IPC request handled", {
      channel: "connections:update",
      frameUrl: event.senderFrame.url,
    });

    const request = UpdateConnectionRequestSchema.parse(rawRequest);
    const connection = connectionStore.updateConnection(request.id, request.config);

    return SavedConnectionSchema.parse(connection);
  });
}
