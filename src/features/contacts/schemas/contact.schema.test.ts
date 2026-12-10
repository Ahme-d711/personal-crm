import { describe, expect, it } from "vitest";
import { contactSchema } from "./contact.schema";

describe("contactSchema", () => {
  it("accepts a valid contact with required company and serviceId and trims whitespace", () => {
    const result = contactSchema.safeParse({
      fullName: "  سارة المنصور  ",
      phone: " +966 50 123 4567 ",
      email: "  sara@example.com  ",
      company: "  Noor Ventures ",
      serviceId: "  svc_123  ",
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
        serviceId: "svc_123",
        jobTitle: "Product Manager",
        notes: "Key account",
      });
    }
  });

  it("allows optional fields to be empty when required fields are provided", () => {
    const result = contactSchema.safeParse({
      fullName: "Omar Al-Khatib",
      company: "Atlas Cloud",
      serviceId: "svc_123",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("");
      expect(result.data.phone).toBe("");
    }
  });

  it("rejects missing company or missing serviceId", () => {
    const noCompany = contactSchema.safeParse({
      fullName: "Omar Al-Khatib",
      company: "  ",
      serviceId: "svc_123",
    });
    expect(noCompany.success).toBe(false);
    if (!noCompany.success) {
      expect(noCompany.error.issues[0]?.message).toBe("validation.companyRequired");
    }

    const noService = contactSchema.safeParse({
      fullName: "Omar Al-Khatib",
      company: "Atlas Cloud",
      serviceId: "",
    });
    expect(noService.success).toBe(false);
    if (!noService.success) {
      expect(noService.error.issues[0]?.message).toBe("validation.serviceRequired");
    }
  });

  it("rejects empty or whitespace-only full name", () => {
    const result = contactSchema.safeParse({
      fullName: "   ",
      company: "Atlas Cloud",
      serviceId: "svc_123",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("validation.fullNameRequired");
    }
  });

  it("rejects invalid email when provided", () => {
    const result = contactSchema.safeParse({
      fullName: "Lina Haddad",
      company: "Cedar Design",
      serviceId: "svc_123",
      email: "not-an-email",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("validation.invalidEmail");
    }
  });
});
