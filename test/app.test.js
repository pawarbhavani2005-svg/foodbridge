process.env.JWT_SECRET = "test-secret-that-is-long-enough";

const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const User = require("../src/models/User");
const Donation = require("../src/models/Donation");
const app = require("../src/app");

test("health endpoint reports API status", async () => {
  const response = await request(app).get("/api/health");
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: "ok", service: "foodbridge-api" });
});

test("unknown routes return a JSON 404", async () => {
  const response = await request(app).get("/api/not-a-route");
  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { message: "Route not found" });
});

test("registration rejects invalid roles and malformed account data", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({ name: "Sam", email: "not-an-email", password: "short", role: "admin", city: "" });
  assert.equal(response.status, 400);
});

test("registration handles an empty request body", async () => {
  const response = await request(app).post("/api/auth/register");
  assert.equal(response.status, 400);
});

test("login rejects malformed credentials before querying the database", async () => {
  const response = await request(app).post("/api/auth/login").send({ email: "bad", password: "" });
  assert.equal(response.status, 400);
});

test("private auth and donation routes reject missing tokens", async () => {
  const responses = await Promise.all([
    request(app).get("/api/auth/me"),
    request(app).get("/api/donations?city=Toronto"),
    request(app).post("/api/donations").send({})
  ]);
  responses.forEach((response) => assert.equal(response.status, 401));
});

test("private routes reject malformed bearer tokens", async () => {
  const response = await request(app)
    .get("/api/donations?city=Toronto")
    .set("Authorization", "Bearer invalid-token");
  assert.equal(response.status, 401);
});

test("malformed JSON receives a client error", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .set("Content-Type", "application/json")
    .send("{");
  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Request body must contain valid JSON");
});

test("user schema permits only donor and NGO roles and hides passwords", () => {
  assert.deepEqual(User.schema.path("role").enumValues, ["donor", "ngo"]);
  assert.equal(User.schema.path("password").options.select, false);
});

test("donation schema restricts units and lifecycle states", () => {
  assert.deepEqual(Donation.schema.path("unit").enumValues, ["servings", "kg", "boxes", "items"]);
  assert.deepEqual(Donation.schema.path("status").enumValues, ["available", "claimed", "completed", "cancelled", "expired"]);
});
