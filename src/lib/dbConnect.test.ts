import { describe, test, expect, vi, beforeEach } from "vitest";
import { Sequelize } from "sequelize";
import { dbConnect } from "./dbConnect";
import { logBuilder } from "./logBuilder";

vi.mock("sequelize", () => ({
  Sequelize: vi.fn(function () {
    return { authenticate: async () => undefined, close: () => undefined };
  }),
}));

const CA = "-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----\n";

const sslPassedTo = (call: number) =>
  (vi.mocked(Sequelize).mock.calls[call][1] as { dialectOptions: { ssl: unknown } })
    .dialectOptions.ssl;

let counter = 0;

const connect = async (ssl: Parameters<typeof dbConnect>[0]["ssl"]) => {
  counter += 1;
  await dbConnect({
    connectionString: `postgres://user:pw@host:5432/db${counter}`,
    log: logBuilder([]),
    ssl,
  });
};

beforeEach(() => {
  vi.mocked(Sequelize).mockClear();
});

describe("dbConnect ssl", () => {
  test("verifies the certificate when given a CA", async () => {
    await connect({ ca: CA, rejectUnauthorized: true });
    expect(sslPassedTo(0)).toEqual({
      require: true,
      ca: CA,
      rejectUnauthorized: true,
    });
  });

  test("lets the options object turn verification on over the legacy default", async () => {
    await connect({ ca: CA });
    expect(sslPassedTo(0)).not.toHaveProperty("rejectUnauthorized", false);
  });

  test("keeps `true` meaning encrypt without verifying, as before", async () => {
    await connect(true);
    expect(sslPassedTo(0)).toEqual({
      require: true,
      rejectUnauthorized: false,
    });
  });

  test("connects without ssl when it is false or absent", async () => {
    await connect(false);
    expect(sslPassedTo(0)).toBe(false);
    vi.mocked(Sequelize).mockClear();
    await connect(undefined);
    expect(sslPassedTo(0)).toBe(false);
  });
});
