const reservedWindowsNames = new Set([
  "con",
  "prn",
  "aux",
  "nul",
  "com1",
  "com2",
  "com3",
  "com4",
  "com5",
  "com6",
  "com7",
  "com8",
  "com9",
  "lpt1",
  "lpt2",
  "lpt3",
  "lpt4",
  "lpt5",
  "lpt6",
  "lpt7",
  "lpt8",
  "lpt9",
]);

function stableHash(input: string): string {
  let hash = 5381;
  for (const char of input) {
    hash = (hash * 33) ^ char.codePointAt(0)!;
  }

  return (hash >>> 0).toString(16).padStart(8, "0").slice(0, 8);
}

export function createSafeSlug(name: string): string {
  const normalized = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "")
    .replace(/-{2,}/gu, "-")
    .slice(0, 64)
    .replace(/-+$/gu, "");

  if (!normalized || reservedWindowsNames.has(normalized)) {
    return `store-${stableHash(name)}`;
  }

  return normalized;
}
