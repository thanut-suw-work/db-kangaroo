import { contextBridge, ipcRenderer } from "electron";

import type { DbBrowserApi } from "./db-browser-api";

const api: DbBrowserApi = {
  app: {
    health: () =>
      ipcRenderer.invoke("app:health") as Promise<
        Awaited<ReturnType<DbBrowserApi["app"]["health"]>>
      >,
  },
  db: {
    testConnection: (config) =>
      ipcRenderer.invoke("db:testConnection", config) as Promise<
        Awaited<ReturnType<DbBrowserApi["db"]["testConnection"]>>
      >,
    browse: (config) =>
      ipcRenderer.invoke("db:browse", config) as Promise<
        Awaited<ReturnType<DbBrowserApi["db"]["browse"]>>
      >,
    easyQuery: (config, request) =>
      ipcRenderer.invoke("db:easyQuery", config, request) as Promise<
        Awaited<ReturnType<DbBrowserApi["db"]["easyQuery"]>>
      >,
    executeQuery: (config, request) =>
      ipcRenderer.invoke("db:executeQuery", config, request) as Promise<
        Awaited<ReturnType<DbBrowserApi["db"]["executeQuery"]>>
      >,
  },
  connections: {
    list: () =>
      ipcRenderer.invoke("connections:list") as Promise<
        Awaited<ReturnType<DbBrowserApi["connections"]["list"]>>
      >,
    create: (config) =>
      ipcRenderer.invoke("connections:create", config) as Promise<
        Awaited<ReturnType<DbBrowserApi["connections"]["create"]>>
      >,
    update: (id, config) =>
      ipcRenderer.invoke("connections:update", { id, config }) as Promise<
        Awaited<ReturnType<DbBrowserApi["connections"]["update"]>>
      >,
  },
};

contextBridge.exposeInMainWorld("dbBrowser", api);
