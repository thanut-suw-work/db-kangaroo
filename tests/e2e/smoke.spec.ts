import { expect, test, type ElectronApplication, type Page } from "@playwright/test";
import { _electron as electron } from "playwright";

test.describe("Electron shell", () => {
  let app: ElectronApplication;
  let page: Page;

  test.beforeAll(async () => {
    app = await electron.launch({
      args: ["."],
    });
    page = await app.firstWindow();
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
    await expect(page.getByRole("button", { name: "History" })).toBeDisabled();

    await page.getByRole("button", { name: "New connection" }).click();
    await expect(page.getByRole("heading", { name: "New connection" })).toBeVisible();

    await page.getByLabel("Profile name").fill("Dev database");
    await page.getByLabel("Host").fill("127.0.0.1");
    await page.getByLabel("Database").fill("app_dev");
    await page.getByLabel("User").fill("db_user");

    await expect(page.getByRole("button", { name: "Test connection" })).toBeVisible();
    await page.getByRole("button", { name: "Save connection" }).click();
    await expect(page.getByText("Dev database")).toBeVisible();
    await expect(page.getByText("db_user@127.0.0.1:5432/app_dev")).toBeVisible();
    await expect(page.getByRole("button", { name: "Explorer" })).toBeDisabled();
  });
});
