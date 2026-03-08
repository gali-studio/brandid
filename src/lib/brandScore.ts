/**
 * Brand Score calculation: sections 70% + assets 30%
 * Matches the database function calc_brand_score
 */
export function calcBrandScore(
  statuses: Record<string, string>,
  assetCount: number = 0
): number {
  const vals = Object.values(statuses);
  if (!vals.length) return 0;

  const weights: Record<string, number> = {
    approved: 1,
    review: 0.5,
    in_review: 0.5,
    needs_changes: 0.2,
    rejected: 0.2,
    pending: 0,
    draft: 0,
  };

  const sectScore = Math.round(
    (vals.reduce((sum, v) => sum + (weights[v] || 0), 0) / vals.length) * 70
  );
  const assetScore = Math.min(30, assetCount * 4);

  return Math.min(100, sectScore + assetScore);
}
