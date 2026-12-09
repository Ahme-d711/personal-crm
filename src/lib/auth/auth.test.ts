import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";
import { createSessionToken, verifySessionToken } from "./session";
import { loginSchema } from "@/features/auth/schemas/login.schema";

describe("password hashing", () => {
  it("hashes and verifies matching passwords with unique salts", () => {
    const hash1 = hashPassword("Admin@12345");
    const hash2 = hashPassword("Admin@12345");

    expect(hash1).not.toBe(hash2);
    expect(verifyPassword("Admin@12345", hash1)).toBe(true);
    expect(verifyPassword("Admin@12345", hash2)).toBe(true);
    expect(verifyPassword("WrongPassword", hash1)).toBe(false);
    expect(verifyPassword("Admin@12345", "malformed-hash")).toBe(false);
  });
});

describe("session token signing", () => {
  it("creates and verifies valid session tokens", () => {
    const token = createSessionToken({
      id: "user_1",
      email: "admin@personal-crm.local",
      name: "Admin",
    });

    const payload = verifySessionToken(token);
    expect(payload).not.toBeNull();
    expect(payload?.userId).toBe("user_1");
    expect(payload?.email).toBe("admin@personal-crm.local");
  });

  it("rejects tampered or missing tokens", () => {
    const token = createSessionToken({
      id: "user_1",
      email: "admin@personal-crm.local",
      name: "Admin",
    });
    const tampered = `${token}x`;

    expect(verifySessionToken(tampered)).toBeNull();
    expect(verifySessionToken(undefined)).toBeNull();
    expect(verifySessionToken("invalid")).toBeNull();
  });
});

describe("loginSchema", () => {
  it("normalizes email and validates required fields", () => {
    const valid = loginSchema.safeParse({
      email: "  Admin@Personal-CRM.local  ",
      password: "Admin@12345",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.email).toBe("admin@personal-crm.local");
    }

    expect(loginSchema.safeParse({ email: "bad", password: "123" }).success).toBe(false);
    expect(
      loginSchema.safeParse({ email: "admin@personal-crm.local", password: "" }).success
    ).toBe(false);
  });
});
