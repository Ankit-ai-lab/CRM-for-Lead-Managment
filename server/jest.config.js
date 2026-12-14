export default {
  testEnvironment: "node",
  // First run downloads the mongod binary + each suite boots its own
  // in-memory server; default 5s hooks are too short for that.
  testTimeout: 60000,
  // Run the env shim before the app (and src/config/env.js) is imported.
  setupFiles: ["<rootDir>/src/config/test-env.js"],
  // Shared in-memory DB lifecycle for every suite.
  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],
  testMatch: ["<rootDir>/tests/**/*.test.js"],
};
