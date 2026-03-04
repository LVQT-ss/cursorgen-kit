'use client';

import { GoogleOAuthProvider } from '@react-oauth/google';

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

export function GoogleAuthProvider({ children }: { children: React.ReactNode }) {
      if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.includes('your-google')) {
            // If no Google Client ID configured, render children without provider
            return <>{children}</>;
      }

      return (
            <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                  {children}
            </GoogleOAuthProvider>
      );
}
