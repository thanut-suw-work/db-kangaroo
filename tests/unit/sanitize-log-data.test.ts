import { describe, expect, it } from "vitest";

import { sanitizeLogData } from "../../src/main/logging/sanitize-log-data";

describe("sanitizeLogData", () => {
  it("redacts credential-shaped fields recursively", () => {
    expect(
      sanitizeLogData({
        profileId: "profile-1",
        password: "secret",
        nested: {
          encryptedPassword: "ciphertext",
          host: "localhost",
        },
      }),
    ).toEqual({
      profileId: "profile-1",
      password: "[redacted]",
      nested: {
        encryptedPassword: "[redacted]",
        host: "localhost",
      },
    });
  });
});
