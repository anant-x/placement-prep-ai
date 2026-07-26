export const INSTITUTION_CONFIG = {
  annualPriceInr: 149_000,
  annualStudentLimit: 300,
  inviteExpiryDays: 14,
  perStudentMockLimit: 12,
  accessDurationDays: 365,
  sessionMaxAgeSeconds: 60 * 60 * 8
} as const;

export function formatInstitutionAnnualPrice() {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(INSTITUTION_CONFIG.annualPriceInr);
}
