import { z } from "zod";

export const successDetectorSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("text_includes"),
    value: z.string().min(1),
  }),
  z.object({
    type: z.literal("url_includes"),
    value: z.string().min(1),
  }),
  z.object({
    type: z.literal("selector_exists"),
    value: z.string().min(1),
  }),
]);

export const formFieldSchema = z.object({
  selector: z.string().min(1),
  value: z.string().min(1),
  type: z.enum(["fill", "select", "check", "click"]).default("fill"),
});

export const formStepSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("goto"),
    url: z.string().url(),
  }),
  z.object({
    action: z.literal("fill"),
    selector: z.string(),
    value: z.string(),
  }),
  z.object({
    action: z.literal("select"),
    selector: z.string(),
    value: z.string(),
  }),
  z.object({
    action: z.literal("check"),
    selector: z.string(),
  }),
  z.object({
    action: z.literal("click"),
    selector: z.string(),
  }),
  z.object({
    action: z.literal("wait_for"),
    selector: z.string(),
    timeoutMs: z.number().int().positive().optional(),
  }),
]);

export const brokerDefinitionSchema = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  category: z.enum(["people_search", "data_broker", "marketing", "other"]).default("people_search"),
  method: z.enum(["email", "form"]),
  enabled: z.boolean().default(true),
  needsManual: z.boolean().default(false),
  privacyEmail: z.string().email().optional(),
  optOutUrl: z.string().url().optional(),
  privacyPolicyUrl: z.string().url().optional(),
  fields: z.record(z.string()).default({}),
  formSteps: z.array(formStepSchema).default([]),
  success: successDetectorSchema.optional(),
  recurrenceDays: z.number().int().positive().default(60),
  notes: z.string().optional(),
  jurisdictionHints: z.array(z.string()).default(["CCPA", "GDPR"]),
});

export type BrokerDefinition = z.infer<typeof brokerDefinitionSchema>;
export type FormStep = z.infer<typeof formStepSchema>;
export type SuccessDetector = z.infer<typeof successDetectorSchema>;
