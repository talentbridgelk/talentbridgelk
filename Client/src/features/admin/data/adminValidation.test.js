import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAuditCsv,
  doesEmailMatchDomain,
  escapeCsvCell,
  isSafeHttpUrl,
  validateEmployerDecision,
  validateFilterQuery,
  validateJobAction,
  validateModerationReason,
  validateUserAction,
} from "./adminValidation.js";

test("validateModerationReason rejects empty, short, numeric-only, and oversized reasons", () => {
  assert.notEqual(validateModerationReason(""), "");
  assert.notEqual(validateModerationReason("short"), "");
  assert.notEqual(validateModerationReason("123456789012"), "");
  assert.notEqual(validateModerationReason("a".repeat(301)), "");
  assert.equal(
    validateModerationReason("Duplicate listing submitted twice."),
    "",
  );
});

test("validateFilterQuery normalizes text and flags oversized queries", () => {
  assert.deepEqual(validateFilterQuery("  Colombo  "), {
    query: "colombo",
    warning: "",
  });

  const tooLong = validateFilterQuery("x".repeat(90));
  assert.equal(tooLong.query.length, 80);
  assert.notEqual(tooLong.warning, "");
});

test("validateJobAction enforces status transitions and removal reason", () => {
  const activeJob = { id: "1", status: "Active" };
  const removedJob = { id: "2", status: "Removed" };

  assert.notEqual(validateJobAction({ action: "remove", job: activeJob, reason: "" }), "");
  assert.equal(
    validateJobAction({
      action: "remove",
      job: activeJob,
      reason: "Misleading stipend details reported.",
    }),
    "",
  );
  assert.notEqual(validateJobAction({ action: "remove", job: removedJob, reason: "Valid reason here" }), "");
  assert.notEqual(validateJobAction({ action: "restore", job: activeJob }), "");
  assert.equal(validateJobAction({ action: "restore", job: removedJob }), "");
});

test("validateEmployerDecision enforces valid transitions and rejection reason", () => {
  const pending = { id: "e1", status: "Pending" };
  const verified = { id: "e2", status: "Verified" };
  const rejected = { id: "e3", status: "Rejected" };

  assert.equal(validateEmployerDecision({ action: "verify", employer: pending }), "");
  assert.notEqual(validateEmployerDecision({ action: "verify", employer: verified }), "");
  assert.notEqual(validateEmployerDecision({ action: "reject", employer: pending, reason: "no" }), "");
  assert.equal(
    validateEmployerDecision({
      action: "reject",
      employer: pending,
      reason: "Registration document could not be verified.",
    }),
    "",
  );
  assert.notEqual(validateEmployerDecision({ action: "reject", employer: rejected, reason: "Valid reason here" }), "");
});

test("validateUserAction protects admin accounts from suspension", () => {
  const admin = { id: "a1", role: "Admin", status: "Active", isCurrentAdmin: true };
  const student = { id: "u1", role: "Student", status: "Active", isCurrentAdmin: false };
  const suspended = { id: "u2", role: "Student", status: "Suspended", isCurrentAdmin: false };

  assert.notEqual(
    validateUserAction({
      action: "suspend",
      user: admin,
      reason: "Attempting to suspend admin account.",
    }),
    "",
  );
  assert.equal(
    validateUserAction({
      action: "suspend",
      user: student,
      reason: "Repeated spam applications detected.",
    }),
    "",
  );
  assert.equal(validateUserAction({ action: "reactivate", user: suspended }), "");
  assert.notEqual(validateUserAction({ action: "reactivate", user: student }), "");
});

test("isSafeHttpUrl and doesEmailMatchDomain validate URLs safely", () => {
  assert.equal(isSafeHttpUrl("https://cloudnova.lk"), true);
  assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
  assert.equal(doesEmailMatchDomain("hr@cloudnova.lk", "https://cloudnova.lk"), true);
  assert.equal(doesEmailMatchDomain("hr@gmail.com", "https://cloudnova.lk"), false);
});

test("escapeCsvCell neutralizes formula injection and escapes quotes", () => {
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
  assert.equal(escapeCsvCell('Hello "Admin"'), '"Hello ""Admin"""');
  const csv = buildAuditCsv([
    {
      timestamp: "2026-12-24T10:00:00.000Z",
      adminEmail: "admin@talentbridgelk.lk",
      action: "Job Removed",
      target: "Test Role",
      reason: "=1+1 test",
    },
  ]);
  assert.match(csv, /"'=1\+1 test"/);
});
