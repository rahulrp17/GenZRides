/**
 * Shared E2E configuration.
 *
 * Credentials are read from environment variables so real accounts never
 * live in source control. Copy `.env.example` to `.env` (git-ignored) and
 * fill in the three test accounts, or export the variables in CI secrets.
 */

export const BASE_URL =
  process.env.E2E_BASE_URL || "https://genzrides.vercel.app";

export const API_BASE =
  process.env.E2E_API_BASE || "https://genzrides-backend.onrender.com/api";

function readEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. ` +
        "Copy .env.example to .env and fill in the E2E test account credentials."
    );
  }
  return value;
}

/*
 * Getters keep validation lazy: Playwright can still collect/list tests
 * without credentials, and the error only fires when a test actually logs in.
 */
export const CUSTOMER = {
  get email() {
    return readEnv("E2E_CUSTOMER_EMAIL");
  },
  get password() {
    return readEnv("E2E_CUSTOMER_PASSWORD");
  },
};

export const DRIVER = {
  get email() {
    return readEnv("E2E_DRIVER_EMAIL");
  },
  get password() {
    return readEnv("E2E_DRIVER_PASSWORD");
  },
};

export const ADMIN = {
  get email() {
    return readEnv("E2E_ADMIN_EMAIL");
  },
  get password() {
    return readEnv("E2E_ADMIN_PASSWORD");
  },
};
