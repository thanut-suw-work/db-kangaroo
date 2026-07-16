import type { DbBrowserApi } from "../../preload/db-browser-api";

declare global {
  interface Window {
    dbBrowser: DbBrowserApi;
  }
}

export {};
