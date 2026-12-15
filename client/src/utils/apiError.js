/** Read the backend error envelope: { success, message, details[] }. */
export function getApiError(err, fallback = 'Something went wrong') {
  const data = err?.response?.data;
  if (!data) return err?.message || fallback;
  if (Array.isArray(data.details) && data.details.length) {
    return data.details.join(' · ');
  }
  return data.message || fallback;
}
