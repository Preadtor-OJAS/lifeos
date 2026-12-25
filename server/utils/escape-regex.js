/**
 * Escapes regex metacharacters in user-supplied search strings
 * to prevent regex injection and ReDoS in MongoDB $regex queries.
 */
export function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
