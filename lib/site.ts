// Only generate public URLs when a deployment has explicitly configured its origin.
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") || undefined;
