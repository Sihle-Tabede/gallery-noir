/**
 * Human-readable message for a failed request. Server messages win; local
 * validation errors (plain `Error`s) are shown as-is; anything else falls back.
 */
export const errorMessage = (error, fallback) => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error instanceof Error && !error.isAxiosError && error.message) return error.message;
  return fallback;
};
