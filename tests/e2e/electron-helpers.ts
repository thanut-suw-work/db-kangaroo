import { expect, type ElectronApplication, type Page } from "@playwright/test";
import { _electron as electron } from "playwright";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function electronLaunchEnv(userDataDir: string): Record<string, string> {
  const env: Record<string, string> = {};

  for (const [key, value] of Object.entries(process.env)) {
    if (key === "ELECTRON_RUN_AS_NODE" || typeof value !== "string") {
      continue;
    }

    env[key] = value;
  }

  env.PWTEST_SKIP_DEVTOOLS = "1";
  env.ELECTRON_USER_DATA = userDataDir;

  return env;
}

export async function launchElectronApp(): Promise<ElectronApplication> {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "db-kangaroo-e2e-"));

  return electron.launch({
    args: [".", `--user-data-dir=${userDataDir}`],
    env: electronLaunchEnv(userDataDir),
  });
}

export async function getAppWindow(app: ElectronApplication): Promise<Page> {
  const deadline = Date.now() + 30_000;

  while (Date.now() < deadline) {
    for (const window of app.windows()) {
      const isAppWindow = await window
        .getByRole("heading", { name: "Connections" })
        .isVisible()
        .catch(() => false);

      if (isAppWindow) {
        return window;
      }
    }

    try {
      const window = await app.waitForEvent("window", { timeout: 2_000 });
      const isAppWindow = await window
        .getByRole("heading", { name: "Connections" })
        .isVisible()
        .catch(() => false);

      if (isAppWindow) {
        return window;
      }
    } catch {
      // Keep polling until the renderer window appears.
    }
  }

  throw new Error("App window with Connections heading not found.");
}

export async function waitForPreloadBridge(page: Page): Promise<void> {
  await expect
    .poll(async () => page.evaluate(() => typeof window.dbBrowser !== "undefined"))
    .toBe(true);
}
