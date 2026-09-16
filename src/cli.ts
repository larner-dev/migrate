#!/usr/bin/env node

import { program } from "commander";
import pkg from "../package.json";
import { resetCommand, ResetCommandOptions } from "./commands/reset";
import {
  truncateAllCommand,
  TruncateAllCommandOptions,
} from "./commands/truncateAll";
import { upCommand, UpCommandOptions } from "./commands/up";
import { setOptionDefaults } from "./lib/setOptionDefaults";
import { Raw } from "./types";

program
  .name("migrate")
  .description("CLI for applying database migrations")
  .version(pkg.version);

program
  .command("up <dir> <credentials...>")
  .description(
    "Apply all new migrations in <dir> to the database(s) using <credentials>. " +
      "<credentials> should be one or more valid db connection strings or json file paths. If a json " +
      "file path is provided, it should contain the following keys: DB_HOST, DB_NAME, DB_PASSWORD, " +
      "DB_PORT, DB_USER."
  )
  .option(
    "-w, --watch",
    "Watch for changes to <dir> and apply migrations any time files in the directory change"
  )
  .option(
    "-f, --filter <regex_pattern>",
    "Only include files in <dir> that match the specified regex pattern. There should be exactly " +
      "one regex capture group that captures the id of the migration from the file path."
  )
  .option(
    "-l, --logLevels",
    "A comma separated list of log levels to display. Valid values are info, warning, error, " +
      "success, all or none. Defaults to all."
  )
  .option("-s, --ssl", "Use ssl when connecting, without verifying the server's certificate.")
  .option(
    "--ssl-ca <path>",
    "Use ssl and verify the server's certificate against the CA in the PEM file at <path>."
  )
  .action(
    (dir: string, connectionString: string[], options: Raw<UpCommandOptions>) =>
      upCommand(dir, connectionString, setOptionDefaults(options))
  );

program
  .command("truncateAll <credentials>")
  .description("TRUNCATE all tables except for the migrations table")
  .option("-s, --ssl", "Use ssl when connecting, without verifying the server's certificate.")
  .option(
    "--ssl-ca <path>",
    "Use ssl and verify the server's certificate against the CA in the PEM file at <path>."
  )
  .option(
    "-l, --logLevels",
    "A comma separated list of log levels to display. Valid values are info, warning, error, " +
      "success, all or none. Defaults to all."
  )
  .action((connectionString, options: Raw<TruncateAllCommandOptions>) =>
    truncateAllCommand(connectionString, setOptionDefaults(options))
  );

program
  .command("reset <dir> <credentials...>")
  .description(
    "Drop all tables (including migrations) and re-run all migrations from scratch. " +
      "<dir> is the directory containing migration files. <credentials> should be one or more " +
      "valid db connection strings or json file paths."
  )
  .option(
    "-f, --filter <regex_pattern>",
    "Only include files in <dir> that match the specified regex pattern. There should be exactly " +
      "one regex capture group that captures the id of the migration from the file path."
  )
  .option("--force", "Skip confirmation prompt (for CI/scripted usage)")
  .option("-s, --ssl", "Use ssl when connecting, without verifying the server's certificate.")
  .option(
    "--ssl-ca <path>",
    "Use ssl and verify the server's certificate against the CA in the PEM file at <path>."
  )
  .option(
    "-l, --logLevels",
    "A comma separated list of log levels to display. Valid values are info, warning, error, " +
      "success, all or none. Defaults to all."
  )
  .action(
    (dir: string, connectionStrings: string[], options: Raw<ResetCommandOptions>) =>
      resetCommand(dir, connectionStrings, setOptionDefaults(options))
  );

program.parse();
