// PROCESSING LAYER: Finds the matching exercise recommendation for a chosen level.
function getRecommendationForLevel(level) {
  if (!PULLUP_RECOMMENDATIONS || !PULLUP_RECOMMENDATIONS[level]) {
    return null;
  }
  return PULLUP_RECOMMENDATIONS[level];
}