import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";
import { type BrokerDefinition, brokerDefinitionSchema } from "./schema.js";

const HERE = dirname(fileURLToPath(import.meta.url));

function brokersDir(): string {
  // Prefer packaged copy next to dist, fall back to source tree during tests
  const candidates = [join(HERE, "brokers"), join(HERE, "..", "brokers")];
  for (const dir of candidates) {
    try {
      readdirSync(dir);
      return dir;
    } catch {
      // continue
    }
  }
  throw new Error("broker catalog directory not found");
}

export function loadBrokerCatalog(): BrokerDefinition[] {
  const dir = brokersDir();
  const files = readdirSync(dir).filter((f) => f.endsWith(".yaml") || f.endsWith(".yml"));
  const brokers: BrokerDefinition[] = [];

  for (const file of files) {
    const raw = readFileSync(join(dir, file), "utf8");
    const parsed = YAML.parse(raw);
    const broker = brokerDefinitionSchema.parse(parsed);
    brokers.push(broker);
  }

  return brokers.sort((a, b) => a.name.localeCompare(b.name));
}

export function getBroker(slug: string): BrokerDefinition | undefined {
  return loadBrokerCatalog().find((b) => b.slug === slug);
}

export function getEnabledBrokers(): BrokerDefinition[] {
  return loadBrokerCatalog().filter((b) => b.enabled);
}
