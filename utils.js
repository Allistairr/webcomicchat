/**
 * Utility functions for comic chat
 */

/**
 * Interpolate between two colors
 * @param {string} color1 - First color (hex)
 * @param {string} color2 - Second color (hex)
 * @param {number} factor - Interpolation factor (0-1)
 * @returns {string} Interpolated color (hex)
 */
export function interpolateColor(color1, color2, factor) {
    if (arguments.length < 3) {
        factor = 0.5;
    }
    
    const result = {...color1};
    
    // Parse colors
    const r1 = parseInt(color1.replace('#', '').substring(0, 2), 16);
    const g1 = parseInt(color1.replace('#', '').substring(2, 4), 16);
    const b1 = parseInt(color1.replace('#', '').substring(4, 6), 16);
    
    const r2 = parseInt(color2.replace('#', '').substring(0, 2), 16);
    const g2 = parseInt(color2.replace('#', '').substring(2, 4), 16);
    const b2 = parseInt(color2.replace('#', '').substring(4, 6), 16);
    
    result.r = Math.round((1 - factor) * r1 + factor * r2);
    result.g = Math.round((1 - factor) * g1 + factor * g2);
    result.b = Math.round((1 - factor) * b1 + factor * b2);
    
    return `rgb(${result.r}, ${result.g}, ${result.b})`;
}
