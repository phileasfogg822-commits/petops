import { useHeaderHeight } from '@react-navigation/elements';

/**
 * Safely get header height - returns 0 if not in a navigator with a header
 * This is useful when a screen might be rendered both in a stack (with header)
 * and in a tab (without header)
 */
export function useSafeHeaderHeight(): number {
  try {
    // Try to get the header height from navigation context
    return useHeaderHeight();
  } catch (error) {
    // Not in a navigation context with a header (e.g., rendered in a tab)
    return 0;
  }
}
