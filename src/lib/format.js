const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

/** Unsigned amount, e.g. ₹1,386.57. Direction is always said in words next to it. */
export function formatAmount(value) {
  return inr.format(Math.abs(Number(value) || 0));
}

/** 1 when the balance is owed to the person, -1 when they owe it, 0 when settled. */
export function direction(value) {
  const num = Number(value) || 0;
  if (Math.abs(num) < 0.01) return 0;
  return num > 0 ? 1 : -1;
}

export const TONES = { '1': 'is-in', '0': 'is-even', '-1': 'is-out' };

/** Money and percentages are compared in hundredths so 33.33 + 33.33 + 33.34 adds up exactly. */
export function toHundredths(value) {
  return Math.round((Number(value) || 0) * 100);
}

export function plural(count, noun) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

export function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}
