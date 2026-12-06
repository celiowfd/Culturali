export interface FirebasePublicConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
}

export function readFirebasePublicConfig(): FirebasePublicConfig | null {
  const apiKey = (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined)?.trim() || '';
  const authDomain = (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined)?.trim() || '';
  const projectId = (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined)?.trim() || '';
  if (!apiKey || !authDomain || !projectId) return null;
  return { apiKey, authDomain, projectId };
}

export function isFirebasePublicConfigPresent(): boolean {
  return readFirebasePublicConfig() !== null;
}
