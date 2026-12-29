// Toggle between the fully assembled and fully exploded endpoints.
// The RAV4's 50% slider detent remains available for manual inspection,
// but the primary Explode action always opens the complete view.
export function nextExplodedAmount(amount, transition) {
  const expanded = transition ? transition.to > 0 : amount > 0.005
  return expanded ? 0 : 1
}
