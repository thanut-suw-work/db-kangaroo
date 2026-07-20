import { z } from "zod";

export const AppHealthSchema = z.object({
  status: z.literal("ok"),
  appName: z.literal("Local PostgreSQL Browser"),
  version: z.string(),
  timestamp: z.string().datetime(),
});

export type AppHealth = z.infer<typeof AppHealthSchema>;

export const DbConnectionConfigSchema = z.object({
  name: z.string().min(1),
  host: z.string().min(1),
  port: z.string().min(1),
  database: z.string().min(1),
  username: z.string(),
  password: z.string(),
  sslMode: z.enum(["prefer", "require", "disable"]),
});

export type DbConnectionConfig = z.infer<typeof DbConnectionConfigSchema>;

export const SavedConnectionSchema = DbConnectionConfigSchema.extend({
  id: z.string().min(1),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type SavedConnection = z.infer<typeof SavedConnectionSchema>;

export const SavedConnectionsSchema = z.array(SavedConnectionSchema);

export const UpdateConnectionRequestSchema = z.object({
  id: z.string().min(1),
  config: DbConnectionConfigSchema,
});

export type UpdateConnectionRequest = z.infer<typeof UpdateConnectionRequestSchema>;

export const DbColumnSchema = z.object({
  schema: z.string(),
  table: z.string(),
  name: z.string(),
  dataType: z.string(),
  isNullable: z.boolean(),
  ordinalPosition: z.number(),
  defaultValue: z.string().nullable(),
});

export type DbColumn = z.infer<typeof DbColumnSchema>;

export const DbTableSchema = z.object({
  schema: z.string(),
  name: z.string(),
  type: z.string(),
  columns: z.array(DbColumnSchema),
});

export type DbTable = z.infer<typeof DbTableSchema>;

export const DbSchemaSchema = z.object({
  name: z.string(),
  tables: z.array(DbTableSchema),
});

export type DbSchema = z.infer<typeof DbSchemaSchema>;

export const DbBrowseResultSchema = z.object({
  schemas: z.array(DbSchemaSchema),
});

export type DbBrowseResult = z.infer<typeof DbBrowseResultSchema>;

export const DbConnectionTestResultSchema = z.object({
  ok: z.boolean(),
  serverVersion: z.string().optional(),
});

export type DbConnectionTestResult = z.infer<typeof DbConnectionTestResultSchema>;

export const DbEasyQueryRequestSchema = z.object({
  schema: z.string().min(1),
  table: z.string().min(1),
  limit: z.number().int().min(1).max(500),
});

export type DbEasyQueryRequest = z.infer<typeof DbEasyQueryRequestSchema>;

export const DbEasyQueryResultSchema = z.object({
  columns: z.array(z.string()),
  rows: z.array(z.record(z.unknown())),
  sql: z.string(),
});

export type DbEasyQueryResult = z.infer<typeof DbEasyQueryResultSchema>;

export const DbExecuteQueryRequestSchema = z.object({
  sql: z.string().trim().min(1).max(102_400),
});

export type DbExecuteQueryRequest = z.infer<typeof DbExecuteQueryRequestSchema>;

export const DbExecuteQueryRowsResultSchema = z.object({
  kind: z.literal("rows"),
  columns: z.array(z.string()),
  rows: z.array(z.record(z.unknown())),
  sql: z.string(),
  rowCount: z.number().int().nonnegative(),
  truncated: z.boolean(),
});

export type DbExecuteQueryRowsResult = z.infer<typeof DbExecuteQueryRowsResultSchema>;

export const DbExecuteQueryCommandResultSchema = z.object({
  kind: z.literal("command"),
  sql: z.string(),
  rowCount: z.number().int().nonnegative(),
  commandTag: z.string(),
});

export type DbExecuteQueryCommandResult = z.infer<typeof DbExecuteQueryCommandResultSchema>;

export const DbExecuteQueryResultSchema = z.discriminatedUnion("kind", [
  DbExecuteQueryRowsResultSchema,
  DbExecuteQueryCommandResultSchema,
]);

export type DbExecuteQueryResult = z.infer<typeof DbExecuteQueryResultSchema>;

export const IpcChannelSchema = z.enum([
  "app:health",
  "db:testConnection",
  "db:browse",
  "db:easyQuery",
  "db:executeQuery",
  "connections:list",
  "connections:create",
  "connections:update",
]);

export type IpcChannel = z.infer<typeof IpcChannelSchema>;

export const allowedIpcChannels = IpcChannelSchema.options;
