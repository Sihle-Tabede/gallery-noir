/**
 * Human-readable message for a failed request. Server messages win; local
 * validation errors (plain `Error`s) are shown as-is; anything else falls back.
 */
export const errorMessage = (error, fallback) => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error instanceof Error && !error.isAxiosError && error.message) return error.message;
  return fallback;
};

/** Marker the API sends (details.reason) while email codes can only reach the studio. */
export const ACCOUNTS_OPENING_SOON = 'accounts_opening_soon';

/** Like errorMessage, but returns ACCOUNTS_OPENING_SOON for that API notice. Render with <FormAlert>. */
export const authErrorMessage = (error, fallback) =>
  error?.response?.data?.details?.reason === ACCOUNTS_OPENING_SOON
    ? ACCOUNTS_OPENING_SOON
    : errorMessage(error, fallback);
