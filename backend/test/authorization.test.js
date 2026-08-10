import test from "node:test";
import assert from "node:assert/strict";
import { authorize } from "../src/middleware/authMiddleware.js";
import User from "../src/model/User.js";

const response = () => ({
  statusCode: 200,
  body: null,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});

test("authorize allows an approved matching role", () => {
  const req = { user: { role: "donor", verificationStatus: "approved" } };
  const res = response();
  let called = false;
  authorize("donor")(req, res, () => { called = true; });
  assert.equal(called, true);
  assert.equal(res.statusCode, 200);
});

test("authorize denies a missing or incorrect role", () => {
  for (const user of [undefined, { role: "volunteer", verificationStatus: "approved" }]) {
    const res = response();
    let called = false;
    authorize("admin")({ user }, res, () => { called = true; });
    assert.equal(called, false);
    assert.equal(res.statusCode, 403);
  }
});

test("authorize denies an unapproved organisation", () => {
  const req = { user: { role: "organisation", verificationStatus: "pending" } };
  const res = response();
  let called = false;
  authorize("organisation")(req, res, () => { called = true; });
  assert.equal(called, false);
  assert.equal(res.statusCode, 403);
  assert.equal(res.body.pendingApproval, true);
});

test("organisation records require organisation identity fields", async () => {
  const user = new User({
    name: "Org Contact",
    email: "org@example.com",
    password: "a-secure-password",
    role: "organisation",
  });
  const error = await user.validate().then(() => null, (validationError) => validationError);
  assert.ok(error.errors.orgName);
  assert.ok(error.errors.registrationNo);
  assert.ok(error.errors.contactPerson);
});

test("new passwords shorter than 12 characters are rejected", async () => {
  const user = new User({
    name: "Donor",
    email: "donor@example.com",
    password: "short",
    role: "donor",
  });
  const error = await user.validate().then(() => null, (validationError) => validationError);
  assert.ok(error.errors.password);
});
