import type { ConnectionOptions } from "tls";
import { LogLevel } from "./lib/logBuilder";

/**
 * How to secure the connection. `true` encrypts without verifying the
 * server's certificate, which is kept for backwards compatibility. Pass the
 * options object instead to verify, for example
 * `{ ca, rejectUnauthorized: true }`.
 */
export type SslOptions = boolean | ConnectionOptions;

export interface GlobalOptions {
  logLevels?: LogLevel[];
  ssl?: SslOptions;
  exitOnCompletion?: boolean;
}

export type Raw<T extends GlobalOptions> = Omit<
  Partial<GlobalOptions>,
  "logLevels" | "ssl"
> &
  Omit<T, "ssl"> & {
    logLevels?: string;
    ssl?: boolean;
    sslCa?: string;
  };

export enum ExitCode {
  Success = 0,
  ConnectionError = 1,
  AuthenticateError = 2,
  QueryError = 3,
  UncaughtException = 4,
}
