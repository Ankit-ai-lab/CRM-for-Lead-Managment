import request from "supertest";
import app from "../src/app.js";
import { authLimiter, aiLimiter } from "../src/middleware/rateLimit.js";

const agent = request(app);

async function registerUser(email) {
  const res = await agent
    .post("/api/auth/register")
    .send({ name: "Rate Limit User", email, password: "password123" });
  return res.body.token;
}

beforeEach(async () => {
  // Fresh limiter windows per test. Collections are wiped by setup.js, but the
  // in-memory limiter store is per-instance and keyed by IP — Supertest shares
  // one loopback IP, so reset both stores or counts leak across tests.
  // eslint-disable-next-line no-restricted-syntax
  await authLimiter.resetKey("127.0.0.1");
  // eslint-disable-next-line no-restricted-syntax
  await aiLimiter.resetKey("127.0.0.1");
});

describe("rate limiting", () => {
  it("limits POST /api/auth/login to 10 per 15 minutes per IP (429 in app format)", async () => {
    // No such user exists, so allowed attempts reach the controller and return
    // its normal 401 — the 11th must be stopped by the limiter instead.
    for (let i = 0; i < 10; i++) {
      const res = await agent
        .post("/api/auth/login")
        .send({ email: "ghost@example.com", password: "password123" });
      expect(res.status).toBe(401);
    }

    const blocked = await agent
      .post("/api/auth/login")
      .send({ email: "ghost@example.com", password: "password123" });
    expect(blocked.status).toBe(429);
    expect(blocked.body.success).toBe(false);
    expect(typeof blocked.body.message).toBe("string");
    expect(blocked.body.message).toMatch(/too many/i);
  });

  it("limits /api/ai/* to 20 per minute per IP (429 in app format)", async () => {
    const token = await registerUser("ai-user@example.com");
    const auth = { Authorization: `Bearer ${token}` };

    for (let i = 0; i < 20; i++) {
      const res = await agent.get("/api/ai/status").set(auth);
      expect(res.status).toBe(200);
    }

    const blocked = await agent.get("/api/ai/status").set(auth);
    expect(blocked.status).toBe(429);
    expect(blocked.body.success).toBe(false);
    expect(typeof blocked.body.message).toBe("string");
    expect(blocked.body.message).toMatch(/too many/i);
  });
});
