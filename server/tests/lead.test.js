import request from "supertest";
import app from "../src/app.js";

async function registerUser(email) {
  const res = await request(app)
    .post("/api/auth/register")
    .send({ name: "Lead Owner", email, password: "password123" });
  return res.body.token;
}

describe("leads", () => {
  it("rejects a lead with an invalid email (400)", async () => {
    const token = await registerUser("owner1@example.com");
    const res = await request(app)
      .post("/api/leads")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Bad Email Lead", email: "not-an-email" });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("creates a valid lead (201)", async () => {
    const token = await registerUser("owner2@example.com");
    const res = await request(app)
      .post("/api/leads")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Jane Prospect",
        email: "jane@example.com",
        company: "Prospect Co",
        value: 5000,
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.lead.name).toBe("Jane Prospect");
    expect(res.body.lead.email).toBe("jane@example.com");
  });

  it("returns 404 when a second user reads the first user's lead", async () => {
    const ownerToken = await registerUser("owner3@example.com");
    const otherToken = await registerUser("other@example.com");

    const created = await request(app)
      .post("/api/leads")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ name: "Private Lead", email: "private@example.com" });
    expect(created.status).toBe(201);

    const res = await request(app)
      .get(`/api/leads/${created.body.lead._id}`)
      .set("Authorization", `Bearer ${otherToken}`);
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
