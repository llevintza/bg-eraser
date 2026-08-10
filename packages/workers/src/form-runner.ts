import { processFormRemoval } from "./form-processor.js";
import type { FormRemovalJob } from "@bg-eraser/shared";

async function main() {
  const raw = process.env.FORM_JOB_JSON;
  if (!raw) {
    throw new Error("FORM_JOB_JSON is required");
  }
  const job = JSON.parse(raw) as FormRemovalJob;
  await processFormRemoval(job);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
