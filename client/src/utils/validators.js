/** Tiny client-side form validators → { field: 'message' }. */

export const required = (value) =>
  value === undefined || value === null || String(value).trim() === '' ? 'Required' : undefined;

export const email = (value) =>
  value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'Invalid email' : undefined;

export const minLength = (n) => (value) =>
  value && value.length < n ? `Min ${n} characters` : undefined;

export const matches = (other, message = 'Values do not match') => (value, values) =>
  value !== values[other] ? message : undefined;

/**
 * validateForm(values, { email: [required, email], ... })
 * Returns only the failing fields.
 */
export const validateForm = (values, rules) => {
  const errors = {};
  for (const [field, checks] of Object.entries(rules)) {
    for (const check of [].concat(checks)) {
      const message = check(values[field], values);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  }
  return errors;
};
