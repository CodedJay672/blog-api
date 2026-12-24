import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildPasswordResetLink,
  createPasswordResetToken,
  hashPasswordResetToken,
} from "./password-reset-token.js";

describe("password reset tokens", () => {
  it("generates a high-entropy token and stores only its deterministic hash", () => {
    const first = createPasswordResetToken();
    const second = createPasswordResetToken();

    assert.match(first.token, /^[A-Za-z0-9_-]{43}$/);
    assert.equal(first.tokenHash, hashPasswordResetToken(first.token));
    assert.notEqual(first.tokenHash, first.token);
    assert.notEqual(first.token, second.token);
  });

  it("adds the token to the configured reset URL", () => {
    const link = new URL(
      buildPasswordResetLink(
        "https://example.com/reset-password?source=email",
        "opaque_token",
      ),
    );

    assert.equal(link.searchParams.get("source"), "email");
    assert.equal(link.searchParams.get("token"), "opaque_token");
  });

  it("rejects insecure non-local reset URLs", () => {
    assert.throws(() =>
      buildPasswordResetLink("http://example.com/reset-password", "token"),
    );
    assert.throws(() => buildPasswordResetLink("not a URL", "token"));
  });
});
