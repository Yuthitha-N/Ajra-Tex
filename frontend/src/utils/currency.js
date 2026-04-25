// AJRA Tex Currency Utility for INR Handling

// Configuration
// If your backend data is already in INR values (e.g., 2500 for a Bed Linen), set this to true.
// If it is in USD (e.g., 30 for a Bed Linen), set this to false to apply conversion.
const DATA_ALREADY_IN_INR = true; 
const USD_TO_INR_RATE = 83.0;

/**
 * Normalizes the input value to a number, handling null/undefined/NaN.
 * @param {any} amount 
 * @returns {number}
 */
export const getDisplayAmount = (amount) => {
    const numericAmount = Number(amount) || 0;
    return DATA_ALREADY_IN_INR ? numericAmount : (numericAmount * USD_TO_INR_RATE);
};

/**
 * Formats a numeric value into a valid INR currency string.
 * @param {number|string} amount 
 * @returns {string}
 */
export const formatINR = (amount) => {
    const value = getDisplayAmount(amount);
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(value);
};

/**
 * Formats a numeric value into a number (no symbol) for charts but with INR scale.
 * @param {number|string} amount 
 * @returns {number}
 */
export const formatNumericINR = (amount) => {
    return Number(getDisplayAmount(amount).toFixed(2));
};
