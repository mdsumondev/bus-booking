/**
 * Non-secret feature flags derived from env vars.
 * Safe to call from Server Components to decide which auth options to render.
 */
export type AuthFeatures = {
  mailEnabled: boolean;
  googleEnabled: boolean;
  facebookEnabled: boolean;
};

export function getAuthFeatures(): AuthFeatures {
  return {
    mailEnabled: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
    googleEnabled: Boolean(
      process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
    ),
    facebookEnabled: Boolean(
      process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET,
    ),
  };
}
