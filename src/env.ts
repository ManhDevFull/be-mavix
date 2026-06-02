import { existsSync, readFileSync } from "fs";
import { join } from "path";

function loadEnvFile(filePath: string) {
  if (!existsSync(filePath)) {
    return;
  }

  const content = readFileSync(filePath, "utf8");

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex <= 0) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();

    // Handle quoted values
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(join(process.cwd(), "..", ".env"));
loadEnvFile(join(process.cwd(), ".env"));

function requireEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function requireNumberEnv(name: string) {
  const value = Number(requireEnv(name));

  if (Number.isNaN(value)) {
    throw new Error(`Environment variable ${name} must be a number`);
  }

  return value;
}

export const appEnv = {
  accessTokenExpiresIn: requireEnv("ACCESS_TOKEN_EXPIRES_IN"),
  backendPort: requireNumberEnv("BACKEND_PORT"),
  databaseUrl: requireEnv("DATABASE_URL"),
  defaultRestaurantSlug: requireEnv("DEFAULT_RESTAURANT_SLUG"),
  frontendPort: requireNumberEnv("FRONTEND_PORT"),
  frontendUrl: requireEnv("FRONTEND_URL"),
  jwtAccessSecret: requireEnv("JWT_ACCESS_SECRET"),
  jwtRefreshSecret: requireEnv("JWT_REFRESH_SECRET"),
  publicAppUrl: requireEnv("PUBLIC_APP_URL"),
  refreshTokenExpiresInDays: requireNumberEnv("REFRESH_TOKEN_EXPIRES_IN_DAYS"),
  workspaceLabel: requireEnv("WORKSPACE_LABEL"),
  smtp: {
    host: requireEnv("SMTP_HOST"),
    port: requireNumberEnv("SMTP_PORT"),
    user: requireEnv("SMTP_USER"),
    pass: requireEnv("SMTP_PASS"),
    from: requireEnv("SMTP_FROM")
  }
};
