import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Code2,
  Columns3,
  Database,
  FileClock,
  Folder,
  FolderTree,
  Plus,
  Play,
  Save,
  ShieldCheck,
  Table2,
  Terminal,
} from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";

import type {
  AppHealth,
  DbBrowseResult,
  DbConnectionConfig,
  DbEasyQueryResult,
  DbExecuteQueryResult,
  DbTable,
  SavedConnection,
} from "../../../shared/contracts/app";
import { isSelectWithoutLimit } from "../../../shared/sql/sql-statement-guard";
import { cn } from "../../lib/utils";
import { MonacoSqlEditor } from "../sql-editor/monaco-sql-editor";

type WorkspaceView = "Connections" | "Explorer" | "Easy Query" | "SQL Editor" | "History";
type ConnectionFeedback = {
  tone: "success" | "warning";
  message: string;
};

const defaultProfile: DbConnectionConfig = {
  name: "Local Postgres",
  host: "localhost",
  port: "5432",
  database: "postgres",
  username: "",
  password: "",
  sslMode: "prefer",
};

const defaultSqlEditorText = 'select * from "public"."users" limit 10;';

const sidebarItems = [
  { label: "Connections", icon: Database },
  { label: "Explorer", icon: FolderTree },
  { label: "Easy Query", icon: Play },
  { label: "SQL Editor", icon: Code2 },
  { label: "History", icon: FileClock },
] satisfies Array<{ label: WorkspaceView; icon: typeof Database }>;

const workspaceCopy: Record<
  WorkspaceView,
  { title: string; description: string; panelTitle: string; panelBody: string; resultBody: string }
> = {
  Connections: {
    title: "Connections",
    description: "Create and select a PostgreSQL connection before browsing or querying.",
    panelTitle: "Saved connections",
    panelBody: "No connections yet",
    resultBody: "Select a connection to unlock Explorer, Easy Query, SQL Editor, and History.",
  },
  Explorer: {
    title: "Schema explorer",
    description: "Browse schemas, tables, and columns from the active connection.",
    panelTitle: "No connection selected",
    panelBody: "Explorer placeholder",
    resultBody: "Tables, views, and routines will appear here after a profile connects.",
  },
  "Easy Query": {
    title: "Easy Query",
    description: "Run a simple table preview without writing SQL by hand.",
    panelTitle: "Table preview builder",
    panelBody: "Select a table",
    resultBody: "Query results appear here after you run a preview.",
  },
  "SQL Editor": {
    title: "SQL Editor",
    description: "Write and execute custom SQL against the active connection.",
    panelTitle: "SQL input",
    panelBody: "SQL editor",
    resultBody: "Query results or command feedback appear here after you run SQL.",
  },
  History: {
    title: "Query history",
    description: "Saved executions and recent activity arrive with the query runner milestones.",
    panelTitle: "No query selected",
    panelBody: "History placeholder",
    resultBody: "Executed statements will be listed here once query execution is available.",
  },
};

export function AppShell(): JSX.Element {
  const [health, setHealth] = useState<AppHealth | null>(null);
  const [bridgeReady, setBridgeReady] = useState(false);
  const [activeView, setActiveView] = useState<WorkspaceView>("Connections");
  const [isConnectionModalOpen, setIsConnectionModalOpen] = useState(false);
  const [editingConnectionId, setEditingConnectionId] = useState<string | null>(null);
  const [profileDraft, setProfileDraft] = useState<DbConnectionConfig>(defaultProfile);
  const [connectionProfiles, setConnectionProfiles] = useState<SavedConnection[]>([]);
  const [connectedProfile, setConnectedProfile] = useState<SavedConnection | null>(null);
  const [connectionFeedback, setConnectionFeedback] = useState<ConnectionFeedback | null>(null);
  const [connectionLoadError, setConnectionLoadError] = useState<string | null>(null);
  const [schemaBrowser, setSchemaBrowser] = useState<DbBrowseResult | null>(null);
  const [isBrowsing, setIsBrowsing] = useState(false);
  const [browseError, setBrowseError] = useState<string | null>(null);
  const [selectedTableKey, setSelectedTableKey] = useState<string>("");
  const [easyQueryLimit, setEasyQueryLimit] = useState(100);
  const [easyQueryResult, setEasyQueryResult] = useState<DbEasyQueryResult | null>(null);
  const [easyQueryPage, setEasyQueryPage] = useState(1);
  const [easyQueryPageSize, setEasyQueryPageSize] = useState(25);
  const [easyQueryError, setEasyQueryError] = useState<string | null>(null);
  const [isRunningEasyQuery, setIsRunningEasyQuery] = useState(false);
  const [isEasyQueryBuilderCollapsed, setIsEasyQueryBuilderCollapsed] = useState(false);
  const [sqlEditorText, setSqlEditorText] = useState(defaultSqlEditorText);
  const [sqlEditorResult, setSqlEditorResult] = useState<DbExecuteQueryResult | null>(null);
  const [sqlEditorPage, setSqlEditorPage] = useState(1);
  const [sqlEditorPageSize, setSqlEditorPageSize] = useState(25);
  const [sqlEditorError, setSqlEditorError] = useState<string | null>(null);
  const [isRunningSqlEditor, setIsRunningSqlEditor] = useState(false);

  const activeCopy = workspaceCopy[activeView];
  const profileSummary = (profile: DbConnectionConfig): string =>
    `${profile.username || "user"}@${profile.host}:${profile.port}/${profile.database}`;
  const connectionSummary = connectedProfile
    ? profileSummary(connectedProfile)
    : "No connection selected";
  const panelTitle =
    activeView === "Explorer" && connectedProfile
      ? `${connectedProfile.name} explorer`
      : activeView === "Explorer"
        ? "Select a connection"
        : activeCopy.panelTitle;
  const availableTables = schemaBrowser?.schemas.flatMap((schema) => schema.tables) ?? [];
  const selectedTable =
    availableTables.find((table) => `${table.schema}.${table.name}` === selectedTableKey) ??
    availableTables[0] ??
    null;
  const easyQueryRows = easyQueryResult?.rows ?? [];
  const easyQueryTotalRows = easyQueryRows.length;
  const easyQueryTotalPages = Math.max(1, Math.ceil(easyQueryTotalRows / easyQueryPageSize));
  const clampedEasyQueryPage = Math.min(easyQueryPage, easyQueryTotalPages);
  const easyQueryStartIndex = (clampedEasyQueryPage - 1) * easyQueryPageSize;
  const easyQueryEndIndex = Math.min(easyQueryStartIndex + easyQueryPageSize, easyQueryTotalRows);
  const paginatedEasyQueryRows = easyQueryRows.slice(easyQueryStartIndex, easyQueryEndIndex);
  const sqlEditorRows = sqlEditorResult?.kind === "rows" ? sqlEditorResult.rows : [];
  const sqlEditorTotalRows = sqlEditorRows.length;
  const sqlEditorTotalPages = Math.max(1, Math.ceil(sqlEditorTotalRows / sqlEditorPageSize));
  const clampedSqlEditorPage = Math.min(sqlEditorPage, sqlEditorTotalPages);
  const sqlEditorStartIndex = (clampedSqlEditorPage - 1) * sqlEditorPageSize;
  const sqlEditorEndIndex = Math.min(sqlEditorStartIndex + sqlEditorPageSize, sqlEditorTotalRows);
  const paginatedSqlEditorRows = sqlEditorRows.slice(sqlEditorStartIndex, sqlEditorEndIndex);
  const showSqlEditorLimitWarning = isSelectWithoutLimit(sqlEditorText);
  const isQueryResultsView = activeView === "Easy Query" || activeView === "SQL Editor";

  useEffect(() => {
    setBridgeReady(typeof window.dbBrowser !== "undefined");
    void window.dbBrowser.app.health().then(setHealth);
    void window.dbBrowser.connections
      .list()
      .then((connections) => {
        setConnectionProfiles(connections);
        setConnectionLoadError(null);
      })
      .catch((error: unknown) => {
        setConnectionLoadError(errorMessageFrom(error));
      });
  }, []);

  useEffect(() => {
    setEasyQueryPage((currentPage) => Math.min(currentPage, easyQueryTotalPages));
  }, [easyQueryTotalPages]);

  useEffect(() => {
    setSqlEditorPage((currentPage) => Math.min(currentPage, sqlEditorTotalPages));
  }, [sqlEditorTotalPages]);

  const updateProfileDraft = (field: keyof DbConnectionConfig, value: string): void => {
    setProfileDraft((currentDraft) => ({
      ...currentDraft,
      [field]: value,
    }));
    setConnectionFeedback(null);
  };

  const isProfileComplete = (profile: DbConnectionConfig): boolean =>
    Boolean(
      profile.name.trim() && profile.host.trim() && profile.port.trim() && profile.database.trim(),
    );

  const errorMessageFrom = (error: unknown): string =>
    error instanceof Error ? error.message : "The database request failed.";

  const openNewConnectionModal = (): void => {
    setEditingConnectionId(null);
    setProfileDraft(defaultProfile);
    setConnectionFeedback(null);
    setIsConnectionModalOpen(true);
  };

  const openEditConnectionModal = (profile: SavedConnection): void => {
    setEditingConnectionId(profile.id);
    setProfileDraft({
      name: profile.name,
      host: profile.host,
      port: profile.port,
      database: profile.database,
      username: profile.username,
      password: "",
      sslMode: profile.sslMode,
    });
    setConnectionFeedback(null);
    setIsConnectionModalOpen(true);
  };

  const saveDraftAsConnection = async (): Promise<SavedConnection> => {
    const savedConnection = {
      ...(await window.dbBrowser.connections.create(profileDraft)),
      password: profileDraft.password,
    };

    setConnectionProfiles((profiles) => [savedConnection, ...profiles]);
    return savedConnection;
  };

  const updateDraftConnection = async (id: string): Promise<SavedConnection> => {
    const updatedConnection = {
      ...(await window.dbBrowser.connections.update(id, profileDraft)),
      password: profileDraft.password,
    };

    setConnectionProfiles((profiles) =>
      profiles.map((profile) => (profile.id === id ? updatedConnection : profile)),
    );
    setConnectedProfile((profile) => (profile?.id === id ? updatedConnection : profile));
    return updatedConnection;
  };

  const testProfile = async (): Promise<void> => {
    if (!isProfileComplete(profileDraft)) {
      setConnectionFeedback({
        tone: "warning",
        message: "Add a profile name, host, port, and database before testing.",
      });
      return;
    }

    try {
      const result = await window.dbBrowser.db.testConnection(profileDraft);
      setConnectionFeedback({
        tone: "success",
        message: result.serverVersion
          ? `Connection succeeded. PostgreSQL ${result.serverVersion}.`
          : "Connection succeeded.",
      });
    } catch (error) {
      setConnectionFeedback({
        tone: "warning",
        message: errorMessageFrom(error),
      });
    }
  };

  const saveProfile = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const saveOperation = editingConnectionId
      ? updateDraftConnection(editingConnectionId)
      : saveDraftAsConnection();

    void saveOperation
      .then(() => {
        setActiveView("Connections");
        setEditingConnectionId(null);
        setIsConnectionModalOpen(false);
      })
      .catch((error: unknown) => {
        setConnectionFeedback({
          tone: "warning",
          message: errorMessageFrom(error),
        });
      });
  };

  const browseConnectedProfile = async (profile: DbConnectionConfig): Promise<void> => {
    setIsBrowsing(true);
    setBrowseError(null);

    try {
      const result = await window.dbBrowser.db.browse(profile);
      setSchemaBrowser(result);
      setSelectedTableKey((currentKey) => {
        const tables = result.schemas.flatMap((schema) => schema.tables);
        const hasCurrentTable = tables.some(
          (table) => `${table.schema}.${table.name}` === currentKey,
        );

        return hasCurrentTable || tables.length === 0
          ? currentKey
          : `${tables[0].schema}.${tables[0].name}`;
      });
    } catch (error) {
      setSchemaBrowser(null);
      setBrowseError(errorMessageFrom(error));
    } finally {
      setIsBrowsing(false);
    }
  };

  const selectConnection = async (profile: SavedConnection): Promise<void> => {
    if (!profile.password) {
      setConnectionFeedback({
        tone: "warning",
        message: "Edit this connection and enter the password before selecting it.",
      });
      openEditConnectionModal(profile);
      return;
    }

    setConnectedProfile(profile);
    setActiveView("Explorer");
    setConnectionFeedback({
      tone: "success",
      message: `${profile.name} is selected for the current session.`,
    });
    await browseConnectedProfile(profile);
  };

  const connectProfile = async (): Promise<void> => {
    if (!isProfileComplete(profileDraft)) {
      setConnectionFeedback({
        tone: "warning",
        message: "Complete the required connection fields before connecting.",
      });
      return;
    }

    const savedConnection = await saveDraftAsConnection();
    setConnectedProfile(savedConnection);
    setActiveView("Explorer");
    setIsConnectionModalOpen(false);
    setConnectionFeedback({
      tone: "success",
      message: `${profileDraft.name} is selected for the current session.`,
    });
    await browseConnectedProfile(savedConnection);
  };

  const openTableInEasyQuery = (table: DbTable): void => {
    setSelectedTableKey(`${table.schema}.${table.name}`);
    setActiveView("Easy Query");
  };

  const formatCellValue = (value: unknown): string => {
    if (value === null || typeof value === "undefined") {
      return "NULL";
    }

    if (typeof value === "object") {
      return JSON.stringify(value);
    }

    if (typeof value === "string") {
      return value;
    }

    if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
      return value.toString();
    }

    return "";
  };

  const runEasyQuery = async (): Promise<void> => {
    if (!connectedProfile || !selectedTable) {
      setEasyQueryError("Connect a profile and choose a table before running a query.");
      return;
    }

    setIsRunningEasyQuery(true);
    setEasyQueryError(null);

    try {
      const result = await window.dbBrowser.db.easyQuery(connectedProfile, {
        schema: selectedTable.schema,
        table: selectedTable.name,
        limit: easyQueryLimit,
      });
      setEasyQueryResult(result);
      setEasyQueryPage(1);
    } catch (error) {
      setEasyQueryResult(null);
      setEasyQueryError(errorMessageFrom(error));
    } finally {
      setIsRunningEasyQuery(false);
    }
  };

  const runSqlEditor = async (): Promise<void> => {
    if (!connectedProfile) {
      setSqlEditorError("Connect a profile before running SQL.");
      return;
    }

    setIsRunningSqlEditor(true);
    setSqlEditorError(null);

    try {
      const result = await window.dbBrowser.db.executeQuery(connectedProfile, {
        sql: sqlEditorText,
      });
      setSqlEditorResult(result);
      setSqlEditorPage(1);
    } catch (error) {
      setSqlEditorResult(null);
      setSqlEditorError(errorMessageFrom(error));
    } finally {
      setIsRunningSqlEditor(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-[280px_1fr] bg-background text-foreground">
      <aside className="border-r border-border bg-white">
        <div className="flex h-16 items-center gap-3 border-b border-border px-4">
          <div className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Database className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-sm font-semibold">Local PostgreSQL Browser</h1>
            <p className="text-xs text-muted-foreground">Milestone 1 foundation</p>
          </div>
        </div>

        <nav className="space-y-1 px-3 pt-3" aria-label="Primary">
          {sidebarItems.map((item) => {
            const isLocked = item.label !== "Connections" && !connectedProfile;

            return (
              <button
                key={item.label}
                type="button"
                disabled={isLocked}
                onClick={() => setActiveView(item.label)}
                aria-current={activeView === item.label ? "page" : undefined}
                className={cn(
                  "flex h-9 w-full items-center gap-2 rounded-md px-3 text-left text-sm",
                  activeView === item.label
                    ? "bg-accent font-medium text-accent-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  isLocked && "cursor-not-allowed opacity-45 hover:bg-transparent",
                )}
              >
                <item.icon className="size-4" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <section className="mt-6 px-3">
          <div className="rounded-md border border-border bg-muted/40 p-3">
            <div className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Secure renderer
            </div>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Preload bridge</dt>
                <dd className="font-medium">{bridgeReady ? "available" : "missing"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Node globals</dt>
                <dd className="font-medium">{"process" in window ? "visible" : "blocked"}</dd>
              </div>
            </dl>
          </div>
        </section>
      </aside>

      <main className="flex min-w-0 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-white px-5">
          <div>
            <h2 className="text-base font-semibold">{activeCopy.title}</h2>
            <p className="text-xs text-muted-foreground">{activeCopy.description}</p>
          </div>
          <div className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-xs">
            <Activity className="size-4 text-emerald-600" aria-hidden="true" />
            {health ? `${health.status} · v${health.version}` : "checking"}
          </div>
        </header>

        <section
          className={cn(
            "grid flex-1 overflow-hidden",
            activeView === "Connections"
              ? "grid-rows-[minmax(280px,1fr)]"
              : activeView === "Easy Query"
                ? isEasyQueryBuilderCollapsed
                  ? "grid-rows-[96px_minmax(0,1fr)]"
                  : "grid-rows-[minmax(0,40%)_minmax(0,1fr)]"
                : activeView === "SQL Editor"
                  ? "grid-rows-[minmax(0,40%)_minmax(0,1fr)]"
                  : "grid-rows-[minmax(280px,1fr)_220px]",
          )}
        >
          <div
            className={cn(
              "min-h-0 bg-surface p-5",
              activeView !== "Connections" && "border-b border-border",
            )}
          >
            <div
              className={cn(
                "flex h-full flex-col overflow-hidden rounded-md border border-border bg-white",
                activeView === "Easy Query" || activeView === "SQL Editor"
                  ? "min-h-0"
                  : "min-h-[280px]",
              )}
            >
              <div className="flex h-11 items-center gap-2 border-b border-border px-4">
                {activeView === "Easy Query" ? (
                  <>
                    <button
                      type="button"
                      aria-label={
                        isEasyQueryBuilderCollapsed ? "Expand SQL builder" : "Collapse SQL builder"
                      }
                      aria-expanded={!isEasyQueryBuilderCollapsed}
                      onClick={() => setIsEasyQueryBuilderCollapsed((isCollapsed) => !isCollapsed)}
                      className="flex size-7 shrink-0 items-center justify-center rounded-md hover:bg-accent"
                    >
                      <ChevronRight
                        className={cn(
                          "size-4 text-muted-foreground transition-transform",
                          !isEasyQueryBuilderCollapsed && "rotate-90",
                        )}
                        aria-hidden="true"
                      />
                    </button>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">SQL builder</p>
                      {isEasyQueryBuilderCollapsed ? (
                        <p className="truncate text-xs text-muted-foreground">
                          {selectedTable
                            ? `${selectedTable.schema}.${selectedTable.name} · limit ${easyQueryLimit}`
                            : "No table selected"}
                        </p>
                      ) : null}
                    </div>
                  </>
                ) : activeView === "SQL Editor" ? (
                  <>
                    <Code2 className="size-4 text-muted-foreground" aria-hidden="true" />
                    <span className="text-sm font-medium">SQL editor</span>
                  </>
                ) : (
                  <>
                    <Terminal className="size-4 text-muted-foreground" aria-hidden="true" />
                    <span className="text-sm font-medium">{panelTitle}</span>
                  </>
                )}
              </div>
              {activeView === "Connections" ? (
                <div className="flex min-h-0 flex-1 flex-col p-4">
                  <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">Saved connections</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {connectedProfile
                          ? `${connectedProfile.name} is selected`
                          : "Select a connection to unlock the workspace."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openNewConnectionModal}
                      className="flex h-8 items-center gap-2 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground"
                    >
                      <Plus className="size-3.5" aria-hidden="true" />
                      New connection
                    </button>
                  </div>

                  {connectionLoadError ? (
                    <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                      {connectionLoadError}
                    </p>
                  ) : null}

                  {connectionProfiles.length > 0 ? (
                    <div className="min-h-0 flex-1 overflow-auto rounded-md border border-border bg-muted/20 p-3">
                      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {connectionProfiles.map((profile) => (
                          <div
                            key={profile.id}
                            className={cn(
                              "rounded-md border bg-white p-4",
                              connectedProfile?.id === profile.id
                                ? "border-primary shadow-sm"
                                : "border-border",
                            )}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold">{profile.name}</p>
                                <p className="mt-1 truncate text-xs text-muted-foreground">
                                  {profileSummary(profile)}
                                </p>
                              </div>
                              <span
                                className={cn(
                                  "rounded-sm px-2 py-1 text-xs font-medium",
                                  connectedProfile?.id === profile.id
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-muted text-muted-foreground",
                                )}
                              >
                                {connectedProfile?.id === profile.id ? "Selected" : "Saved"}
                              </span>
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => openEditConnectionModal(profile)}
                                className="h-8 rounded-md border border-border bg-white text-sm font-medium hover:bg-accent"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={connectedProfile?.id === profile.id}
                                onClick={() => {
                                  void selectConnection(profile);
                                }}
                                className="h-8 rounded-md border border-border bg-white text-sm font-medium hover:bg-accent disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
                              >
                                {connectedProfile?.id === profile.id ? "Selected" : "Select"}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex min-h-0 flex-1 items-center justify-center rounded-md border border-dashed border-border bg-muted/30 p-8 text-center">
                      <div>
                        <p className="text-sm font-medium">No connections yet</p>
                        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                          Create a connection profile, then select it to enable Explorer, Easy
                          Query, SQL Editor, and History.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : activeView === "Explorer" ? (
                <div className="min-h-0 flex-1 overflow-auto p-4">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">
                        {connectedProfile ? connectedProfile.name : activeCopy.panelBody}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {connectedProfile
                          ? connectionSummary
                          : "Connect a profile to load schemas, tables, and columns."}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!connectedProfile || isBrowsing}
                      onClick={() => {
                        if (connectedProfile) {
                          void browseConnectedProfile(connectedProfile);
                        }
                      }}
                      className="h-8 rounded-md border border-border bg-white px-3 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isBrowsing ? "Loading" : "Refresh"}
                    </button>
                  </div>

                  {browseError ? (
                    <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                      {browseError}
                    </p>
                  ) : null}

                  {schemaBrowser && schemaBrowser.schemas.length > 0 ? (
                    <div className="space-y-2 font-mono text-xs">
                      {schemaBrowser.schemas.map((schema) => (
                        <details key={schema.name} open className="group">
                          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-sm px-2 py-1.5 hover:bg-accent">
                            <ChevronRight className="size-3 text-muted-foreground transition-transform group-open:rotate-90" />
                            <Folder className="size-4 text-amber-600" aria-hidden="true" />
                            <span className="font-semibold">{schema.name}</span>
                            <span className="text-muted-foreground">{schema.tables.length}</span>
                          </summary>
                          <div className="ml-5 border-l border-border pl-2">
                            {schema.tables.map((table) => (
                              <details
                                key={`${table.schema}.${table.name}`}
                                className="group/table"
                              >
                                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-sm px-2 py-1.5 hover:bg-accent">
                                  <ChevronRight className="size-3 text-muted-foreground transition-transform group-open/table:rotate-90" />
                                  <Table2 className="size-4 text-sky-700" aria-hidden="true" />
                                  <span className="font-medium">{table.name}</span>
                                  <span className="text-muted-foreground">
                                    {table.type.toLowerCase()}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(event) => {
                                      event.preventDefault();
                                      event.stopPropagation();
                                      openTableInEasyQuery(table);
                                    }}
                                    className="ml-auto rounded-sm border border-border bg-white px-2 py-0.5 font-sans text-[11px] hover:bg-accent"
                                  >
                                    Query
                                  </button>
                                </summary>
                                <div className="ml-5 border-l border-border pl-2">
                                  {table.columns.map((column) => (
                                    <div
                                      key={`${table.schema}.${table.name}.${column.name}`}
                                      className="grid grid-cols-[18px_minmax(120px,1fr)_140px_80px] gap-2 rounded-sm px-2 py-1.5"
                                    >
                                      <Columns3
                                        className="size-3.5 text-muted-foreground"
                                        aria-hidden="true"
                                      />
                                      <span className="font-medium">{column.name}</span>
                                      <span className="text-muted-foreground">
                                        {column.dataType}
                                      </span>
                                      <span className="text-muted-foreground">
                                        {column.isNullable ? "nullable" : "required"}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </details>
                            ))}
                          </div>
                        </details>
                      ))}
                    </div>
                  ) : null}

                  {schemaBrowser && schemaBrowser.schemas.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No user schemas or tables were found.
                    </p>
                  ) : null}

                  {!schemaBrowser && !browseError ? (
                    <p className="text-sm text-muted-foreground">
                      {isBrowsing ? "Loading database structure." : "No database structure loaded."}
                    </p>
                  ) : null}
                </div>
              ) : activeView === "Easy Query" ? (
                <div className="min-h-0 flex-1 overflow-hidden">
                  {!isEasyQueryBuilderCollapsed ? (
                    <div className="grid h-full min-h-0 gap-3 overflow-auto p-4 lg:grid-cols-[minmax(280px,380px)_1fr]">
                      <div className="grid content-start gap-3 sm:grid-cols-[1fr_96px_auto] lg:grid-cols-1">
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-muted-foreground">Table</span>
                          <select
                            value={
                              selectedTable ? `${selectedTable.schema}.${selectedTable.name}` : ""
                            }
                            onChange={(event) => {
                              setSelectedTableKey(event.target.value);
                              setEasyQueryPage(1);
                            }}
                            disabled={availableTables.length === 0}
                            className="h-9 w-full rounded-sm border border-border bg-white px-2 text-sm outline-none focus:border-primary disabled:opacity-50"
                          >
                            {availableTables.length === 0 ? (
                              <option value="">No tables loaded</option>
                            ) : null}
                            {availableTables.map((table) => (
                              <option
                                key={`${table.schema}.${table.name}`}
                                value={`${table.schema}.${table.name}`}
                              >
                                {table.schema}.{table.name}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-muted-foreground">Limit</span>
                          <input
                            type="number"
                            min={1}
                            max={500}
                            value={easyQueryLimit}
                            onChange={(event) => {
                              setEasyQueryLimit(
                                Math.min(
                                  500,
                                  Math.max(1, Number.parseInt(event.target.value, 10) || 1),
                                ),
                              );
                              setEasyQueryPage(1);
                            }}
                            className="h-9 w-full rounded-sm border border-border bg-white px-2 text-sm outline-none focus:border-primary"
                          />
                        </label>

                        <button
                          type="button"
                          disabled={!connectedProfile || !selectedTable || isRunningEasyQuery}
                          onClick={() => {
                            void runEasyQuery();
                          }}
                          className="flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50 sm:self-end lg:self-auto"
                        >
                          <Play className="size-4" aria-hidden="true" />
                          {isRunningEasyQuery ? "Running" : "Run preview"}
                        </button>
                      </div>

                      <div className="min-h-0 overflow-auto rounded-md border border-border bg-muted/30 p-3">
                        <p className="text-xs font-medium uppercase text-muted-foreground">
                          SQL preview
                        </p>
                        <pre className="mt-2 max-h-36 overflow-auto rounded-sm bg-white p-3 text-xs">
                          {selectedTable
                            ? `select *\nfrom "${selectedTable.schema}"."${selectedTable.name}"\nlimit ${easyQueryLimit};`
                            : "select *\nfrom <table>\nlimit 100;"}
                        </pre>
                        {!connectedProfile ? (
                          <p className="mt-2 text-xs text-amber-700">
                            Connect a profile before running an Easy Query.
                          </p>
                        ) : null}
                        {connectedProfile && availableTables.length === 0 ? (
                          <p className="mt-2 text-xs text-muted-foreground">
                            Open Explorer and refresh the database structure to choose a table.
                          </p>
                        ) : null}
                        {easyQueryError ? (
                          <p className="mt-2 text-xs text-amber-700">{easyQueryError}</p>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : activeView === "SQL Editor" ? (
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">SQL statement</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Run one `SELECT`, `INSERT`, `UPDATE`, or `DELETE` statement at a time.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!connectedProfile || isRunningSqlEditor}
                      onClick={() => {
                        void runSqlEditor();
                      }}
                      className="flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Play className="size-4" aria-hidden="true" />
                      {isRunningSqlEditor ? "Running" : "Run"}
                    </button>
                  </div>

                  {showSqlEditorLimitWarning ? (
                    <p className="mb-3 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                      This `SELECT` has no `LIMIT`. Results are capped at 500 rows on the
                      server.
                    </p>
                  ) : null}

                  {!connectedProfile ? (
                    <p className="mb-3 text-xs text-amber-700">
                      Connect a profile before running SQL.
                    </p>
                  ) : null}

                  {sqlEditorError ? (
                    <p className="mb-3 text-xs text-amber-700">{sqlEditorError}</p>
                  ) : null}

                  <div className="min-h-0 flex-1 overflow-hidden rounded-md border border-border">
                    <MonacoSqlEditor
                      value={sqlEditorText}
                      onChange={setSqlEditorText}
                      onRun={() => {
                        void runSqlEditor();
                      }}
                      placeholder={defaultSqlEditorText}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-1 items-center justify-center p-8 text-center">
                  <div>
                    <p className="text-sm font-medium">{activeCopy.panelBody}</p>
                    <p className="mt-2 max-w-md text-sm text-muted-foreground">
                      Monaco tabs, connection selectors, and execution controls are reserved for
                      Milestone 5.
                    </p>
                    {connectionFeedback ? (
                      <p className="mt-3 max-w-md text-xs text-muted-foreground">
                        {connectionFeedback.message}
                      </p>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </div>

          {activeView !== "Connections" ? (
            <div
              className={cn(
                "min-w-0 p-5",
                isQueryResultsView ? "bg-surface" : "bg-white",
              )}
            >
              <div
                className={cn(
                  "flex h-full min-h-0 min-w-0 flex-col rounded-md border bg-white",
                  isQueryResultsView ? "border-primary/40 shadow-sm" : "border-border",
                )}
              >
                <div className="flex h-10 shrink-0 items-center justify-between border-b border-border px-4 text-sm font-medium">
                  <span>{activeView === "Easy Query" || activeView === "SQL Editor" ? "Query results" : "Results"}</span>
                  {activeView === "Easy Query" && easyQueryResult ? (
                    <span className="font-mono text-xs font-normal text-muted-foreground">
                      {easyQueryTotalRows} rows
                    </span>
                  ) : null}
                  {activeView === "SQL Editor" && sqlEditorResult?.kind === "rows" ? (
                    <span className="font-mono text-xs font-normal text-muted-foreground">
                      {sqlEditorResult.rowCount} rows
                      {sqlEditorResult.truncated ? " (truncated to 500)" : ""}
                    </span>
                  ) : null}
                </div>
                <div className="min-h-0 min-w-0 flex-1 overflow-auto">
                  {activeView === "Easy Query" && easyQueryResult ? (
                    <table className="w-max min-w-full border-collapse text-left text-xs">
                      <thead className="sticky top-0 z-10 bg-muted shadow-sm">
                        <tr>
                          {easyQueryResult.columns.map((column) => (
                            <th
                              key={column}
                              className="min-w-40 whitespace-nowrap border-b border-r border-border px-3 py-2 font-semibold"
                            >
                              {column}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedEasyQueryRows.map((row, rowIndex) => {
                          const absoluteRowIndex = easyQueryStartIndex + rowIndex;

                          return (
                            <tr key={absoluteRowIndex} className="odd:bg-white even:bg-muted/30">
                              {easyQueryResult.columns.map((column) => (
                                <td
                                  key={`${absoluteRowIndex}.${column}`}
                                  className="min-w-40 max-w-[320px] truncate whitespace-nowrap border-b border-r border-border px-3 py-2"
                                  title={formatCellValue(row[column])}
                                >
                                  {formatCellValue(row[column])}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  ) : activeView === "SQL Editor" && sqlEditorResult?.kind === "rows" ? (
                    <table className="w-max min-w-full border-collapse text-left text-xs">
                      <thead className="sticky top-0 z-10 bg-muted shadow-sm">
                        <tr>
                          {sqlEditorResult.columns.map((column) => (
                            <th
                              key={column}
                              className="min-w-40 whitespace-nowrap border-b border-r border-border px-3 py-2 font-semibold"
                            >
                              {column}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedSqlEditorRows.map((row, rowIndex) => {
                          const absoluteRowIndex = sqlEditorStartIndex + rowIndex;

                          return (
                            <tr key={absoluteRowIndex} className="odd:bg-white even:bg-muted/30">
                              {sqlEditorResult.columns.map((column) => (
                                <td
                                  key={`${absoluteRowIndex}.${column}`}
                                  className="min-w-40 max-w-[320px] truncate whitespace-nowrap border-b border-r border-border px-3 py-2"
                                  title={formatCellValue(row[column])}
                                >
                                  {formatCellValue(row[column])}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  ) : activeView === "SQL Editor" && sqlEditorResult?.kind === "command" ? (
                    <div className="flex h-full items-center justify-center p-6">
                      <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                        <p className="font-medium">Statement executed successfully.</p>
                        <p className="mt-2 font-mono text-xs">{sqlEditorResult.commandTag}</p>
                        <p className="mt-2 text-xs">
                          {sqlEditorResult.rowCount} row
                          {sqlEditorResult.rowCount === 1 ? "" : "s"} affected
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex h-full items-center justify-center p-4 text-sm text-muted-foreground">
                      {activeView === "Easy Query" && easyQueryResult?.sql
                        ? easyQueryResult.sql
                        : activeView === "SQL Editor" && sqlEditorResult?.sql
                          ? sqlEditorResult.sql
                          : activeCopy.resultBody}
                    </div>
                  )}
                </div>
                {activeView === "Easy Query" && easyQueryResult ? (
                  <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-t border-border px-4 text-xs">
                    <span className="text-muted-foreground">
                      {easyQueryTotalRows > 0
                        ? `${easyQueryStartIndex + 1}-${easyQueryEndIndex} of ${easyQueryTotalRows}`
                        : "0 rows"}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-2 text-muted-foreground">
                        Rows
                        <select
                          value={easyQueryPageSize}
                          onChange={(event) => {
                            setEasyQueryPageSize(Number.parseInt(event.target.value, 10));
                            setEasyQueryPage(1);
                          }}
                          className="h-8 rounded-sm border border-border bg-white px-2 text-xs text-foreground outline-none focus:border-primary"
                        >
                          {[10, 25, 50, 100].map((pageSize) => (
                            <option key={pageSize} value={pageSize}>
                              {pageSize}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={clampedEasyQueryPage <= 1}
                          onClick={() => setEasyQueryPage((currentPage) => currentPage - 1)}
                          className="flex size-8 items-center justify-center rounded-md border border-border bg-white hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45"
                          aria-label="Previous page"
                        >
                          <ChevronLeft className="size-4" aria-hidden="true" />
                        </button>
                        <span className="min-w-20 text-center font-mono text-muted-foreground">
                          {clampedEasyQueryPage} / {easyQueryTotalPages}
                        </span>
                        <button
                          type="button"
                          disabled={clampedEasyQueryPage >= easyQueryTotalPages}
                          onClick={() => setEasyQueryPage((currentPage) => currentPage + 1)}
                          className="flex size-8 items-center justify-center rounded-md border border-border bg-white hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45"
                          aria-label="Next page"
                        >
                          <ChevronRight className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
                {activeView === "SQL Editor" && sqlEditorResult?.kind === "rows" ? (
                  <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-t border-border px-4 text-xs">
                    <span className="text-muted-foreground">
                      {sqlEditorTotalRows > 0
                        ? `${sqlEditorStartIndex + 1}-${sqlEditorEndIndex} of ${sqlEditorTotalRows}`
                        : "0 rows"}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-2 text-muted-foreground">
                        Rows
                        <select
                          value={sqlEditorPageSize}
                          onChange={(event) => {
                            setSqlEditorPageSize(Number.parseInt(event.target.value, 10));
                            setSqlEditorPage(1);
                          }}
                          className="h-8 rounded-sm border border-border bg-white px-2 text-xs text-foreground outline-none focus:border-primary"
                        >
                          {[10, 25, 50, 100].map((pageSize) => (
                            <option key={pageSize} value={pageSize}>
                              {pageSize}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={clampedSqlEditorPage <= 1}
                          onClick={() => setSqlEditorPage((currentPage) => currentPage - 1)}
                          className="flex size-8 items-center justify-center rounded-md border border-border bg-white hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45"
                          aria-label="Previous page"
                        >
                          <ChevronLeft className="size-4" aria-hidden="true" />
                        </button>
                        <span className="min-w-20 text-center font-mono text-muted-foreground">
                          {clampedSqlEditorPage} / {sqlEditorTotalPages}
                        </span>
                        <button
                          type="button"
                          disabled={clampedSqlEditorPage >= sqlEditorTotalPages}
                          onClick={() => setSqlEditorPage((currentPage) => currentPage + 1)}
                          className="flex size-8 items-center justify-center rounded-md border border-border bg-white hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45"
                          aria-label="Next page"
                        >
                          <ChevronRight className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </section>
      </main>

      {isConnectionModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
          <form
            onSubmit={saveProfile}
            className="max-h-[calc(100vh-2rem)] w-full max-w-xl overflow-auto rounded-md border border-border bg-white p-5 shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold">
                  {editingConnectionId ? "Edit connection" : "New connection"}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {editingConnectionId
                    ? "Update the saved connection profile."
                    : "Store the connection profile locally for this session."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsConnectionModalOpen(false)}
                className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent"
              >
                Close
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <label className="block space-y-1 md:col-span-2">
                <span className="text-xs font-medium text-muted-foreground">Profile name</span>
                <input
                  value={profileDraft.name}
                  onChange={(event) => updateProfileDraft("name", event.target.value)}
                  className="h-9 w-full rounded-sm border border-border bg-white px-2 text-sm outline-none focus:border-primary"
                  required
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted-foreground">Host</span>
                <input
                  value={profileDraft.host}
                  onChange={(event) => updateProfileDraft("host", event.target.value)}
                  className="h-9 w-full rounded-sm border border-border bg-white px-2 text-sm outline-none focus:border-primary"
                  required
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted-foreground">Port</span>
                <input
                  value={profileDraft.port}
                  onChange={(event) => updateProfileDraft("port", event.target.value)}
                  className="h-9 w-full rounded-sm border border-border bg-white px-2 text-sm outline-none focus:border-primary"
                  inputMode="numeric"
                  required
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted-foreground">Database</span>
                <input
                  value={profileDraft.database}
                  onChange={(event) => updateProfileDraft("database", event.target.value)}
                  className="h-9 w-full rounded-sm border border-border bg-white px-2 text-sm outline-none focus:border-primary"
                  required
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted-foreground">User</span>
                <input
                  value={profileDraft.username}
                  onChange={(event) => updateProfileDraft("username", event.target.value)}
                  className="h-9 w-full rounded-sm border border-border bg-white px-2 text-sm outline-none focus:border-primary"
                  autoComplete="username"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted-foreground">Password</span>
                <input
                  value={profileDraft.password}
                  onChange={(event) => updateProfileDraft("password", event.target.value)}
                  className="h-9 w-full rounded-sm border border-border bg-white px-2 text-sm outline-none focus:border-primary"
                  type="password"
                  autoComplete="current-password"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted-foreground">SSL mode</span>
                <select
                  value={profileDraft.sslMode}
                  onChange={(event) => updateProfileDraft("sslMode", event.target.value)}
                  className="h-9 w-full rounded-sm border border-border bg-white px-2 text-sm outline-none focus:border-primary"
                >
                  <option value="prefer">Prefer</option>
                  <option value="require">Require</option>
                  <option value="disable">Disable</option>
                </select>
              </label>
            </div>

            {connectionFeedback ? (
              <p
                className={cn(
                  "mt-4 rounded-sm border px-3 py-2 text-sm",
                  connectionFeedback.tone === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-amber-200 bg-amber-50 text-amber-800",
                )}
              >
                {connectionFeedback.message}
              </p>
            ) : null}

            <div
              className={cn(
                "mt-5 grid gap-2",
                editingConnectionId ? "md:grid-cols-2" : "md:grid-cols-3",
              )}
            >
              <button
                type="button"
                onClick={() => {
                  void testProfile();
                }}
                className="h-9 rounded-md border border-border bg-white px-3 text-sm font-medium hover:bg-accent"
              >
                Test connection
              </button>
              {!editingConnectionId ? (
                <button
                  type="button"
                  onClick={() => {
                    void connectProfile();
                  }}
                  className="h-9 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground"
                >
                  Connect
                </button>
              ) : null}
              <button
                type="submit"
                className="flex h-9 items-center justify-center gap-2 rounded-md bg-foreground px-3 text-sm font-medium text-white"
              >
                <Save className="size-4" aria-hidden="true" />
                {editingConnectionId ? "Save changes" : "Save connection"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
