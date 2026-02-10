// This static route is replaced by the dynamic [domainSlug] route.
// Re-export to avoid conflicts. The dynamic route handles /accounts.
export { default } from '@/app/[locale]/(main)/[domainSlug]/page';
