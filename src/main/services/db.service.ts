import { Client, type ClientConfig } from "pg";

import type {
  DbBrowseResult,
  DbColumn,
  DbConnectionConfig,
  DbConnectionTestResult,
  DbEasyQueryRequest,
  DbEasyQueryResult,
  DbExecuteQueryRequest,
  DbExecuteQueryResult,
  DbTable,
} from "../../shared/contracts/app";
import {
  assertSingleAllowedStatement,
  type SqlStatementKind,
} from "../../shared/sql/sql-statement-guard";

type TableRow = {
  table_schema: string;
  table_name: string;
  table_type: string;
};

type ColumnRow = {
  table_schema: string;
  table_name: string;
  column_name: string;
  data_type: string;
  is_nullable: "YES" | "NO";
  ordinal_position: number;
  column_default: string | null;
};

type VersionRow = {
  server_version: string;
};

const MAX_SELECT_ROWS = 500;

export class DbService {
  public async testConnection(config: DbConnectionConfig): Promise<DbConnectionTestResult> {
    const client = this.createClient(config);

    try {
      await client.connect();
      const result = await client.query<VersionRow>("select current_setting('server_version') as server_version");

      return {
        ok: true,
        serverVersion: result.rows[0]?.server_version,
      };
    } finally {
      await client.end();
    }
  }

  public async browse(config: DbConnectionConfig): Promise<DbBrowseResult> {
    const client = this.createClient(config);

    try {
      await client.connect();

      const [tablesResult, columnsResult] = await Promise.all([
        client.query<TableRow>(`
          select table_schema, table_name, table_type
          from information_schema.tables
          where table_schema not in ('pg_catalog', 'information_schema')
          order by table_schema, table_name
        `),
        client.query<ColumnRow>(`
          select
            table_schema,
            table_name,
            column_name,
            data_type,
            is_nullable,
            ordinal_position,
            column_default
          from information_schema.columns
          where table_schema not in ('pg_catalog', 'information_schema')
          order by table_schema, table_name, ordinal_position
        `),
      ]);

      const columnsByTable = new Map<string, DbColumn[]>();

      for (const column of columnsResult.rows) {
        const key = this.tableKey(column.table_schema, column.table_name);
        const columns = columnsByTable.get(key) ?? [];

        columns.push({
          schema: column.table_schema,
          table: column.table_name,
          name: column.column_name,
          dataType: column.data_type,
          isNullable: column.is_nullable === "YES",
          ordinalPosition: column.ordinal_position,
          defaultValue: column.column_default,
        });
        columnsByTable.set(key, columns);
      }

      const tablesBySchema = new Map<string, DbTable[]>();

      for (const table of tablesResult.rows) {
        const tables = tablesBySchema.get(table.table_schema) ?? [];

        tables.push({
          schema: table.table_schema,
          name: table.table_name,
          type: table.table_type,
          columns: columnsByTable.get(this.tableKey(table.table_schema, table.table_name)) ?? [],
        });
        tablesBySchema.set(table.table_schema, tables);
      }

      return {
        schemas: Array.from(tablesBySchema.entries()).map(([name, tables]) => ({ name, tables })),
      };
    } finally {
      await client.end();
    }
  }

  public async easyQuery(
    config: DbConnectionConfig,
    request: DbEasyQueryRequest,
  ): Promise<DbEasyQueryResult> {
    const client = this.createClient(config);
    const sql = `select * from ${this.quoteIdentifier(request.schema)}.${this.quoteIdentifier(request.table)} limit $1`;

    try {
      await client.connect();
      const result = await client.query<Record<string, unknown>>(sql, [request.limit]);

      return {
        columns: result.fields.map((field) => field.name),
        rows: result.rows,
        sql: `select * from ${this.quoteIdentifier(request.schema)}.${this.quoteIdentifier(request.table)} limit ${request.limit}`,
      };
    } finally {
      await client.end();
    }
  }

  public async executeQuery(
    config: DbConnectionConfig,
    request: DbExecuteQueryRequest,
  ): Promise<DbExecuteQueryResult> {
    const sql = request.sql;
    const statementKind = assertSingleAllowedStatement(sql);
    const client = this.createClient(config);

    try {
      await client.connect();

      if (statementKind === "SELECT") {
        return this.executeSelectQuery(client, sql);
      }

      return this.executeCommandQuery(client, sql);
    } finally {
      await client.end();
    }
  }

  private async executeSelectQuery(
    client: Client,
    sql: string,
  ): Promise<DbExecuteQueryResult> {
    const result = await client.query<Record<string, unknown>>(sql);
    const rowCount = result.rows.length;
    const truncated = rowCount > MAX_SELECT_ROWS;

    return {
      kind: "rows",
      columns: result.fields.map((field) => field.name),
      rows: truncated ? result.rows.slice(0, MAX_SELECT_ROWS) : result.rows,
      sql,
      rowCount,
      truncated,
    };
  }

  private async executeCommandQuery(
    client: Client,
    sql: string,
  ): Promise<DbExecuteQueryResult> {
    const result = await client.query(sql);

    return {
      kind: "command",
      sql,
      rowCount: result.rowCount ?? 0,
      commandTag: result.command ?? "",
    };
  }

  public getStatementKindForLogging(sql: string): SqlStatementKind | "rejected" {
    try {
      return assertSingleAllowedStatement(sql);
    } catch {
      return "rejected";
    }
  }

  private createClient(config: DbConnectionConfig): Client {
    const clientConfig: ClientConfig = {
      host: config.host,
      port: Number.parseInt(config.port, 10),
      database: config.database,
      user: config.username || undefined,
      password: config.password,
      ssl: config.sslMode === "disable" ? false : { rejectUnauthorized: config.sslMode === "require" },
      connectionTimeoutMillis: 5_000,
    };

    return new Client(clientConfig);
  }

  private tableKey(schema: string, table: string): string {
    return `${schema}.${table}`;
  }

  private quoteIdentifier(identifier: string): string {
    return `"${identifier.replaceAll('"', '""')}"`;
  }
}
