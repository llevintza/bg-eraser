export function isMockMode(): boolean {
  return process.env.MOCK_WORKERS === "true" || process.env.MOCK_WORKERS === "1";
}

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}
