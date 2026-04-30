export const formatDate = (value) => {
  if (!value) {
    return 'N/A';
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
  }).format(new Date(value));
};

export const formatDateTime = (value) => {
  if (!value) {
    return 'N/A';
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
};

export const formatCurrency = (value) => {
  if (value === undefined || value === null || value === '') {
    return 'N/A';
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number(value));
};

export const formatNumber = (value) => {
  if (value === undefined || value === null || value === '') {
    return 'N/A';
  }

  return new Intl.NumberFormat('en-US').format(Number(value));
};

export const formatList = (value) => {
  if (!value) {
    return 'N/A';
  }

  if (Array.isArray(value)) {
    return value.length ? value.join(', ') : 'N/A';
  }

  return value;
};

export const toInputDate = (value) => {
  if (!value) {
    return '';
  }

  return new Date(value).toISOString().slice(0, 10);
};

export const toInputDateTime = (value) => {
  if (!value) {
    return '';
  }

  return new Date(value).toISOString().slice(0, 16);
};
