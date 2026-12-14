import request from "supertest";
import app from "../src/app.js";

describe("auth", () => {
  const user = {
    name: "Test User",
    email: "test@example.com",
    password: "password123",
    company: "Test Co",
  };

  it("registers a valid user (201, token, no password exposed)", async () => {
    const res = await request(app).post("/api/auth/register").send(user);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.token).toBe("string");
    expect(res.body.token.length).toBeGreaterThan(0);
    expect(res.body.user.email).toBe(user.email);
    expect(res.body.user.password).toBeUndefined();
  });

  it("logs in with a wrong password (401)", async () => {
    await request(app).post("/api/auth/register").send(user);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: user.email, password: "wrong-password1" });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it("rejects GET /api/auth/me without a token (401)", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
