const secretKeys = ["password", "encryptedPassword", "connectionString", "sslClientKey"];

export function sanitizeLogData(data: unknown): unknown {
  if (Array.isArray(data)) {
    return data.map((item) => sanitizeLogData(item));
  }

  if (data && typeof data === "object") {
    return Object.fromEntries(
      Object.entries(data).map(([key, value]) => [
        key,
        secretKeys.includes(key) ? "[redacted]" : sanitizeLogData(value),
      ]),
    );
  }

  return data;
}
