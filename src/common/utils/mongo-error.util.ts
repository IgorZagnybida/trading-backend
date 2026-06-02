export function isDuplicateKeyError(err: unknown): boolean {
  if (typeof err !== "object" || err === null || !("code" in err)) {
    return false;
  }

  return (err as { code?: unknown }).code === 11000;
}
