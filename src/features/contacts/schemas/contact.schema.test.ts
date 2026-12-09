import { describe, expect, it } from "vitest";
import { contactSchema } from "./contact.schema";

describe("contactSchema", () => {
  it("accepts a valid contact and trims whitespace", () => {
    const result = contactSchema.safeParse({
      fullName: "  سارة المنصور  ",
      phone: " +966 50 123 4567 ",
      email: "  sara@example.com  ",
      company: "  Noor Ventures ",
      jobTitle: "  Product Manager ",
      notes: "  Key account  ",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        fullName: "سارة المنصور",
        phone: "+966 50 123 4567",
        email: "sara@example.com",
        company: "Noor Ventures",
        jobTitle: "Product Manager",
        notes: "Key account",
      });
    }
  });

  it("allows optional fields to be empty or omitted", () => {
    const result = contactSchema.safeParse({
      fullName: "Omar Al-Khatib",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("");
      expect(result.data.phone).toBe("");
    }
  });

  it("rejects empty or whitespace-only full name", () => {
    const result = contactSchema.safeParse({
      fullName: "   ",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("validation.fullNameRequired");
    }
  });

  it("rejects a 1-character full name", () => {
    const result = contactSchema.safeParse({
      fullName: "A",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("validation.fullNameTooShort");
    }
  });

  it("rejects invalid email when provided", () => {
    const result = contactSchema.safeParse({
      fullName: "Lina Haddad",
      email: "not-an-email",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("validation.invalidEmail");
    }
  });
});
