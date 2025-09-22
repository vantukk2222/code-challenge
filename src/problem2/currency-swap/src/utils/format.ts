/**
 * Formats numbers for display with appropriate decimal places and thousands separators
 * @param n - The number/string to format, or null/undefined
 * @param d - Maximum decimal places for numbers < 1000 (default: 6)
 * @returns Formatted string representation of the number
 */
export const fmt = (n: number | string | null | undefined, d = 6) => {
    // Handle edge cases: return dash for null, undefined, or invalid numbers
    if (n === null || n === undefined || Number.isNaN(Number(n))) return '-'

    // Convert input to number (handles both number and string inputs)
    const s = Number(n)

    // Special case: return '0' for zero values (cleaner than '0.000000')
    if (s === 0) return '0'

    // For large numbers (≥1000): use locale formatting with max 2 decimal places
    // This adds thousands separators (e.g., 1,234.56) and limits precision
    if (s >= 1000) return s.toLocaleString(undefined, { maximumFractionDigits: 2 })

    // For smaller numbers (<1000): use locale formatting with custom decimal places
    // This allows more precision for small values (e.g., 0.123456)
    return s.toLocaleString(undefined, { maximumFractionDigits: d })
}