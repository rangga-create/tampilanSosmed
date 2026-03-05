/**
 * Masking email untuk menampilkan email dengan format yang aman
 * Contoh: nama@email.com -> na***@email.com
 */
export function maskEmail(email: string): string {
  const [localPart, domain] = email.split("@");

  if (localPart.length <= 2) {
    return `${localPart}***@${domain}`;
  }

  const visibleChars = Math.ceil(localPart.length / 3);
  const maskedPart =
    localPart.substring(0, visibleChars) +
    "*".repeat(Math.max(3, localPart.length - visibleChars));

  return `${maskedPart}@${domain}`;
}
