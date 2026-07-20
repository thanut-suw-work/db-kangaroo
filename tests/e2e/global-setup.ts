import { execSync, spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import net from "node:net";

let viteProcess: ChildProcessWithoutNullStreams | null = null;

function stopExistingDevServer(port: number): void {
  try {
    execSync(`lsof -ti tcp:${port} | xargs kill -9`, { stdio: "ignore" });
  } catch {
    // No process was listening on the port.
  }
}

function waitForPort(port: number, timeoutMs = 30_000): Promise<void> {
  const startedAt = Date.now();

  return new Promise((resolve, reject) => {
    const attempt = (): void => {
      const socket = net.connect({ port, host: "localhost" });

      socket.once("connect", () => {
        socket.end();
        resolve();
      });

      socket.once("error", () => {
        socket.destroy();

        if (Date.now() - startedAt >= timeoutMs) {
          reject(new Error(`Timed out waiting for Vite dev server on port ${port}.`));
          return;
        }

        setTimeout(attempt, 250);
      });
    };

    attempt();
  });
}

export default async function globalSetup(): Promise<() => Promise<void>> {
  delete process.env.ELECTRON_RUN_AS_NODE;

  const rendererPort = 5173;
  stopExistingDevServer(rendererPort);

  viteProcess = spawn(
    process.platform === "win32" ? "npx.cmd" : "npx",
    ["vite", "--config", "vite.renderer.config.ts", "--port", String(rendererPort), "--strictPort"],
    {
      cwd: process.cwd(),
      stdio: "pipe",
      env: process.env,
    },
  );

  viteProcess.stderr.on("data", (chunk: Buffer) => {
    process.stderr.write(chunk);
  });

  await waitForPort(rendererPort);

  return async () => {
    if (!viteProcess || viteProcess.killed) {
      return;
    }

    viteProcess.kill("SIGTERM");

    await new Promise<void>((resolve) => {
      viteProcess?.once("exit", () => resolve());
      setTimeout(() => {
        if (viteProcess && !viteProcess.killed) {
          viteProcess.kill("SIGKILL");
        }
        resolve();
      }, 5_000);
    });

    viteProcess = null;
  };
}
