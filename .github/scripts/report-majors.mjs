#!/usr/bin/env node
// Reads `pnpm outdated --format json` output and prints a markdown table of the
// upgrades that need an intentional stacked PR. Prints nothing when there are
// none, so the caller can treat empty output as "nothing to report".
//
// "Breaking" here is deliberately wider than semver-major: for pre-1.0 packages a
// MINOR bump (0.24 -> 0.25) is the breaking one, and Dependabot classifies it as
// semver-minor, so a major-only filter would miss it entirely.

import { readFileSync } from "node:fs";

const parts = (version) =>
  String(version ?? "")
    .replace(/^[^0-9]*/, "")
    .split(".")
    .map((n) => Number.parseInt(n, 10));

const isBreaking = (current, latest) => {
  const [curMajor, curMinor] = parts(current);
  const [latMajor, latMinor] = parts(latest);
  if (!Number.isInteger(curMajor) || !Number.isInteger(latMajor)) return false;
  if (latMajor !== curMajor) return latMajor > curMajor;
  // Pre-1.0: a minor bump is the breaking one.
  return curMajor === 0 && Number.isInteger(latMinor) && latMinor > curMinor;
};

const isEntry = (value) =>
  value && typeof value === "object" && typeof value.latest === "string";

// `pnpm outdated --format json` is a flat {name: entry} map; with `-r` it may
// instead be {projectPath: {name: entry}}. Accept either.
function* walk(node) {
  if (!node || typeof node !== "object") return;
  for (const [name, value] of Object.entries(node)) {
    if (isEntry(value)) yield [name, value];
    else yield* walk(value);
  }
}

const file = process.argv[2];
let raw;
try {
  raw = readFileSync(file, "utf8").trim();
} catch {
  process.exit(0); // no file -> nothing to report
}
if (!raw) process.exit(0);

let data;
try {
  data = JSON.parse(raw);
} catch {
  process.exit(0); // pnpm printed something non-JSON -> report nothing rather than fail
}

// Dedupe by package: the same dep can appear in several workspace projects.
const rows = new Map();
for (const [name, entry] of walk(data)) {
  const current = entry.current ?? entry.wanted;
  if (!current || !isBreaking(current, entry.latest)) continue;
  const existing = rows.get(name);
  if (!existing) rows.set(name, { name, current, latest: entry.latest });
}

if (rows.size === 0) process.exit(0);

const sorted = [...rows.values()].sort((a, b) => a.name.localeCompare(b.name));
console.log("| Package | Current | Latest |");
console.log("|---------|---------|--------|");
for (const { name, current, latest } of sorted) {
  console.log(`| \`${name}\` | ${current} | ${latest} |`);
}
