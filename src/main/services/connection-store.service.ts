import path from "node:path";
import { randomUUID } from "node:crypto";

import Database from "better-sqlite3";

import type { DbConnectionConfig, SavedConnection } from "../../shared/contracts/app";

type ConnectionRow = {
  id: string;
  name: string;
  host: string;
  port: string;
  database_name: string;
  username: string;
  ssl_mode: "prefer" | "require" | "disable";
  created_at: string;
  updated_at: string;
};

export class ConnectionStoreService {
  private readonly db: Database.Database;

  public constructor(userDataPath: string) {
    this.db = new Database(path.join(userDataPath, "connections.sqlite"));
    this.db.pragma("journal_mode = WAL");
    this.migrate();
  }

  public listConnections(): SavedConnection[] {
    const rows = this.db
      .prepare(
        `
          select id, name, host, port, database_name, username, ssl_mode, created_at, updated_at
          from connections
          order by updated_at desc, name asc
        `,
      )
      .all() as ConnectionRow[];

    return rows.map((row) => this.rowToConnection(row));
  }

  public createConnection(config: DbConnectionConfig): SavedConnection {
    const now = new Date().toISOString();
    const connection: SavedConnection = {
      ...config,
      id: randomUUID(),
      password: "",
      createdAt: now,
      updatedAt: now,
    };

    this.db
      .prepare(
        `
          insert into connections (
            id,
            name,
            host,
            port,
            database_name,
            username,
            ssl_mode,
            created_at,
            updated_at
          )
          values (@id, @name, @host, @port, @databaseName, @username, @sslMode, @createdAt, @updatedAt)
        `,
      )
      .run({
        id: connection.id,
        name: connection.name,
        host: connection.host,
        port: connection.port,
        databaseName: connection.database,
        username: connection.username,
        sslMode: connection.sslMode,
        createdAt: connection.createdAt,
        updatedAt: connection.updatedAt,
      });

    return connection;
  }

  public updateConnection(id: string, config: DbConnectionConfig): SavedConnection {
    const existing = this.db
      .prepare(
        `
          select id, name, host, port, database_name, username, ssl_mode, created_at, updated_at
          from connections
          where id = ?
        `,
      )
      .get(id) as ConnectionRow | undefined;

    if (!existing) {
      throw new Error("Connection not found.");
    }

    const updatedAt = new Date().toISOString();

    this.db
      .prepare(
        `
          update connections
          set
            name = @name,
            host = @host,
            port = @port,
            database_name = @databaseName,
            username = @username,
            ssl_mode = @sslMode,
            updated_at = @updatedAt
          where id = @id
        `,
      )
      .run({
        id,
        name: config.name,
        host: config.host,
        port: config.port,
        databaseName: config.database,
        username: config.username,
        sslMode: config.sslMode,
        updatedAt,
      });

    return {
      ...config,
      id,
      password: "",
      createdAt: existing.created_at,
      updatedAt,
    };
  }

  private migrate(): void {
    this.db.exec(`
      create table if not exists connections (
        id text primary key,
        name text not null,
        host text not null,
        port text not null,
        database_name text not null,
        username text not null default '',
        ssl_mode text not null check (ssl_mode in ('prefer', 'require', 'disable')),
        created_at text not null,
        updated_at text not null
      );

      create index if not exists idx_connections_updated_at
      on connections(updated_at desc);
    `);
  }

  private rowToConnection(row: ConnectionRow): SavedConnection {
    return {
      id: row.id,
      name: row.name,
      host: row.host,
      port: row.port,
      database: row.database_name,
      username: row.username,
      password: "",
      sslMode: row.ssl_mode,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
