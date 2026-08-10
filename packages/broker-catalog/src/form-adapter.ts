import type { SubjectPii } from "@bg-eraser/shared";
import type { BrokerDefinition, FormStep } from "./schema.js";
import { renderTemplate } from "./templates.js";

export interface ResolvedFormPlan {
  brokerSlug: string;
  needsManual: boolean;
  optOutUrl?: string;
  steps: FormStep[];
  success?: BrokerDefinition["success"];
  notes?: string;
}

export function buildFormPlan(broker: BrokerDefinition, subject: SubjectPii): ResolvedFormPlan {
  if (broker.needsManual) {
    return {
      brokerSlug: broker.slug,
      needsManual: true,
      optOutUrl: broker.optOutUrl,
      steps: [],
      notes: broker.notes,
    };
  }

  const steps = broker.formSteps.map((step) => {
    if (step.action === "goto") {
      return { ...step, url: renderTemplate(step.url, subject) };
    }
    if (step.action === "fill" || step.action === "select") {
      return { ...step, value: renderTemplate(step.value, subject) };
    }
    return step;
  });

  return {
    brokerSlug: broker.slug,
    needsManual: false,
    optOutUrl: broker.optOutUrl,
    steps,
    success: broker.success,
    notes: broker.notes,
  };
}
