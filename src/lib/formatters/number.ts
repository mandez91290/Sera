/**
 * French number formatting utilities
 * Following French conventions: space as thousands separator, comma as decimal
 */

export function formatNumber(n: number, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat('fr-FR', options).format(n);
}

export function formatCurrency(n: number) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(n);
}

export function formatPercent(n: number) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'percent',
    maximumFractionDigits: 2,
  }).format(n / 100);
}

export function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, '');

  // Format as 06 12 34 56 78
  if (digits.length === 10) {
    return digits.match(/.{2}/g)?.join(' ') || phone;
  }

  // International format: +33 6 12 34 56 78
  if (digits.length === 11 && digits.startsWith('33')) {
    const national = digits.slice(2);
    const formatted = national.match(/.{2}/g)?.join(' ');
    return `+33 ${formatted}`;
  }

  return phone;
}

export function formatSIRET(siret: string) {
  const digits = siret.replace(/\D/g, '');
  if (digits.length !== 14) return siret;

  // Format: 123 456 789 12345
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
}
