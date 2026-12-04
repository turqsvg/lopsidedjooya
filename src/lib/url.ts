// Canonical address of the site. Defaults to the custom domain so Google
// indexes lopsidedjooya.fyi and not the *.vercel.app address.
// Override with NEXT_PUBLIC_SITE_URL if the domain ever changes.
const raw = process.env.NEXT_PUBLIC_SITE_URL || 'https://lopsidedjooya.fyi';
export const siteUrl = raw.replace(/\/+$/, '');
