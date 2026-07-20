import { expect, test, type ElectronApplication, type Page } from "@playwright/test";

import {
  getAppWindow,
  launchElectronApp,
  waitForPreloadBridge,
} from "./electron-helpers";

test.describe("Electron shell", () => {
  let app: ElectronApplication;
  let page: Page;

  test.beforeAll(async () => {
    app = await launchElectronApp();
    page = await getAppWindow(app);
  });

  test.afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  test("renders the isolated renderer and typed preload bridge", async () => {
    await expect(page.getByRole("heading", { name: "Connections" })).toBeVisible();
    await expect(page.getByText("Preload bridge")).toBeVisible();

    await expect(
      page.evaluate(async () => ({
        hasBridge: typeof window.dbBrowser !== "undefined",
        hasNodeProcess: "process" in window,
        health: await window.dbBrowser.app.health(),
      })),
    ).resolves.toMatchObject({
      hasBridge: true,
      hasNodeProcess: false,
      health: {
        status: "ok",
        appName: "Local PostgreSQL Browser",
      },
    });
  });

  test("accepts clicks on shell controls", async () => {
    await expect(page.getByRole("button", { name: "Explorer" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Easy Query" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "SQL Editor" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "History" })).toBeDisabled();

    await page.getByRole("button", { name: "New connection" }).click();
    await expect(page.getByRole("heading", { name: "New connection" })).toBeVisible();

    await page.getByLabel("Profile name").fill("Dev database");
    await page.getByLabel("Host").fill("127.0.0.1");
    await page.getByLabel("Database").fill("app_dev");
    await page.getByLabel("User").fill("db_user");

    await expect(page.getByRole("button", { name: "Test connection" })).toBeVisible();
    await page.getByRole("button", { name: "Save connection" }).click();
    await expect(page.getByRole("heading", { name: "Connections" })).toBeVisible();
    await expect(page.getByText("Dev database").first()).toBeVisible();
    await expect(page.getByText("db_user@127.0.0.1:5432/app_dev").first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Explorer" })).toBeDisabled();
  });
});

test.describe("SQL Editor", () => {
  let app: ElectronApplication;
  let page: Page;

  test.describe.configure({ mode: "serial" });

  test.beforeAll(async () => {
    app = await launchElectronApp();
    page = await getAppWindow(app);
    await waitForPreloadBridge(page);

    // Renderer-only e2e: avoid requiring real Postgres.
    await page.evaluate(() => {
      window.dbBrowser.db.browse = async () => ({ schemas: [] });
    });
  });

  test.beforeEach(async () => {
    if (await page.getByRole("button", { name: "SQL Editor" }).isEnabled()) {
      await page.getByRole("button", { name: "SQL Editor" }).click();
    }
  });

  test.afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  test("SQL Editor tab is disabled when no connection is selected", async () => {
    const sqlEditorButton = page.getByRole("button", { name: "SQL Editor" });
    await expect(sqlEditorButton).toBeDisabled();
  });

  test("SQL Editor tab appears in sidebar", async () => {
    const sqlEditorButton = page.getByRole("button", { name: "SQL Editor" });
    await expect(sqlEditorButton).toBeVisible();
  });

  test("saving a connection with password unlocks SQL Editor tab", async () => {
    await page.getByRole("button", { name: "New connection" }).click();
    await expect(page.getByRole("heading", { name: "New connection" })).toBeVisible();

    await page.getByLabel("Profile name").fill("E2E Test DB");
    await page.getByLabel("Host").fill("127.0.0.1");
    await page.getByLabel("Port").fill("5432");
    await page.getByLabel("Database").fill("test_db");
    await page.getByLabel("User").fill("test_user");
    await page.getByLabel("Password").fill("test_pass");

    await page.getByRole("button", { name: "Connect", exact: true }).click();

    await expect(page.getByRole("button", { name: "SQL Editor" })).toBeEnabled({ timeout: 10_000 });
  });

  test("navigating to SQL Editor shows editor UI", async () => {
    await page.getByRole("button", { name: "SQL Editor" }).click();

    await expect(page.getByRole("heading", { name: "SQL Editor" })).toBeVisible();
    await expect(page.getByText("SQL statement")).toBeVisible();
    await expect(
      page.getByText("Run one `SELECT`, `INSERT`, `UPDATE`, or `DELETE` statement at a time."),
    ).toBeVisible();
  });

  test("Run button is visible in SQL Editor", async () => {
    const runButton = page.getByRole("button", { name: "Run" });
    await expect(runButton).toBeVisible();
  });

  test("SQL Editor shows query results panel and Monaco input", async () => {
    await expect(page.getByText("Query results", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Query results or command feedback appear here after you run SQL."),
    ).toBeVisible();
    await expect(page.locator(".monaco-editor")).toBeVisible({ timeout: 30_000 });
  });
});
