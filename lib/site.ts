// Only generate public URLs when a deployment has explicitly configured its origin.
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") || undefined;

export const hasOperatorDetails = Boolean(
  process.env.SITE_OPERATOR?.trim() || process.env.SITE_ADDRESS?.trim() || process.env.SITE_EMAIL?.trim()
);
