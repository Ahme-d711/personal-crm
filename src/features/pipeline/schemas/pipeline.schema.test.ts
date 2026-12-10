import { describe, expect, it } from "vitest";
import { stageTransitionSchema } from "./pipeline.schema";
import { parseOptionalPrice, serviceSchema } from "@/features/services/schemas/service.schema";
import { activitySchema } from "@/features/activities/schemas/activity.schema";

describe("serviceSchema", () => {
  it("validates and trims service fields", () => {
    const result = serviceSchema.safeParse({
      name: "  Website Development  ",
      description: "  Full-stack web app  ",
      defaultPrice: "15000",
      isActive: true,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Website Development");
      expect(parseOptionalPrice(result.data.defaultPrice)).toBe(15000);
    }
  });

  it("rejects negative prices and short names", () => {
    expect(serviceSchema.safeParse({ name: "A" }).success).toBe(false);
    expect(
      serviceSchema.safeParse({ name: "Consulting", defaultPrice: "-50" }).success
    ).toBe(false);
  });
});

describe("stageTransitionSchema", () => {
  it("accepts valid stage transitions with optional service and value", () => {
    const result = stageTransitionSchema.safeParse({
      contactId: "c_123",
      toStage: "CLIENT",
      serviceId: "s_456",
      value: "25000",
      note: "Signed contract",
    });
    expect(result.success).toBe(true);
  });

  it("rejects converting to CLIENT without a service", () => {
    const result = stageTransitionSchema.safeParse({
      contactId: "c_123",
      toStage: "CLIENT",
      serviceId: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("validation.serviceRequiredForClient");
    }
  });

  it("allows non-CLIENT stages without a service", () => {
    expect(
      stageTransitionSchema.safeParse({
        contactId: "c_123",
        toStage: "PROPOSAL",
        serviceId: "",
      }).success
    ).toBe(true);
  });

  it("rejects invalid stage names", () => {
    expect(
      stageTransitionSchema.safeParse({
        contactId: "c_123",
        toStage: "UNKNOWN_STAGE",
      }).success
    ).toBe(false);
  });
});

describe("activity VISIT and nextStep fields", () => {
  it("accepts VISIT activity type with outcome, nextStep, and nextStepDate", () => {
    const result = activitySchema.safeParse({
      contactId: "c_123",
      type: "VISIT",
      title: "On-site office visit",
      outcome: "Positive meeting",
      nextStep: "Send final contract",
      nextStepDate: "2026-12-15",
      createFollowUpTask: true,
      occurredAt: "2026-12-10T11:00",
    });
    expect(result.success).toBe(true);
  });
});
