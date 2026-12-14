// Test-only env shim. Loaded via Jest `setupFiles`, before anything imports
// src/config/env.js (which throws if MONGO_URI / JWT_SECRET are missing).
// Pure assignments only — no app imports here, or the check would run too late.
//
// MONGO_URI starts as a placeholder so env.js passes its fail-fast check;
// tests/setup.js repoints it at the in-memory server in beforeAll.
process.env.NODE_ENV = "test";
process.env.MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/test-placeholder";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-only-jwt-secret";
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";
process.env.MONGO_DB_NAME = process.env.MONGO_DB_NAME || "test_crm";
process.env.CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
