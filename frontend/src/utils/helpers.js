/**
 * Extracts a human-readable message from an Axios error, falling back
 * gracefully for network errors or unexpected shapes.
 */
export const getErrorMessage = (error) => {
  if (!error) return 'Something went wrong';

  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.response?.data?.errors?.length) {
    return error.response.data.errors.map((e) => e.message).join(', ');
  }

  if (error.message === 'Network Error') {
    return 'Unable to reach the server. Please check your connection.';
  }

  return error.message || 'Something went wrong';
};

/** Extracts field-level validation errors for use with react-hook-form's setError */
export const getFieldErrors = (error) => {
  return error.response?.data?.errors || [];
};

export const getInitials = (name = '') => {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
};

/** Deterministic pastel-ish color from a string, used for avatar backgrounds */
export const stringToColor = (str = '') => {
  const colors = [
    '#e8a33d',
    '#e85d5d',
    '#6fa85e',
    '#4f9fd6',
    '#8b6fd6',
    '#d67a9e',
    '#c98a4b',
    '#5a9e8f',
  ];
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};
