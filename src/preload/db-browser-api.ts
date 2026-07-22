import type {
  AppHealth,
  DbBrowseResult,
  DbConnectionConfig,
  DbConnectionTestResult,
  DbEasyQueryRequest,
  DbEasyQueryResult,
  DbRawQueryRequest,
  DbRawQueryResult,
  SavedConnection,
} from "../shared/contracts/app";

export interface DbBrowserApi {
  app: {
    health: () => Promise<AppHealth>;
  };
  db: {
    testConnection: (config: DbConnectionConfig) => Promise<DbConnectionTestResult>;
    browse: (config: DbConnectionConfig) => Promise<DbBrowseResult>;
    easyQuery: (
      config: DbConnectionConfig,
      request: DbEasyQueryRequest,
    ) => Promise<DbEasyQueryResult>;
    rawQuery: (
      config: DbConnectionConfig,
      request: DbRawQueryRequest,
    ) => Promise<DbRawQueryResult>;
  };
  connections: {
    list: () => Promise<SavedConnection[]>;
    create: (config: DbConnectionConfig) => Promise<SavedConnection>;
    update: (id: string, config: DbConnectionConfig) => Promise<SavedConnection>;
  };
}
