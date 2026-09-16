import { mkdtempSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { setOptionDefaults } from "./setOptionDefaults";
import { LogLevel } from "./logBuilder";

const CA = "-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----\n";

let directory: string;
let caPath: string;

beforeAll(() => {
  directory = mkdtempSync(join(tmpdir(), "migrate-ssl-ca-"));
  caPath = join(directory, "ca.crt");
  writeFileSync(caPath, CA);
});

afterAll(() => {
  rmSync(directory, { recursive: true, force: true });
});

describe("setOptionDefaults ssl", () => {
  test("reads --ssl-ca into ssl options that verify the certificate", () => {
    expect(setOptionDefaults({ sslCa: caPath }).ssl).toEqual({
      ca: CA,
      rejectUnauthorized: true,
    });
  });

  test("leaves --ssl alone when no CA is given", () => {
    expect(setOptionDefaults({ ssl: true }).ssl).toBe(true);
    expect(setOptionDefaults({}).ssl).toBeUndefined();
  });

  test("never passes the CA path through as an option of its own", () => {
    expect(setOptionDefaults({ sslCa: caPath })).not.toHaveProperty("sslCa");
  });

  test("throws rather than connecting unverified when the CA file is missing", () => {
    expect(() => setOptionDefaults({ sslCa: join(directory, "absent.crt") })).toThrow();
  });

  test("still fills in log levels", () => {
    expect(setOptionDefaults({ sslCa: caPath }).logLevels).toEqual(
      Object.values(LogLevel)
    );
  });
});
