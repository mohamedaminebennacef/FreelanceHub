import { Platform } from "react-native";

// Profil fourni par le fournisseur social ou par le sélecteur de démonstration.
export interface SocialProfile {
  providerId: string;
  name: string;
  email: string;
}

export type SocialPicker = (
  provider: "google" | "facebook",
  resolve: (profile: SocialProfile | null) => void,
) => void;

let openPicker: SocialPicker | null = null;

// L'écran partagé enregistre ici son modal afin que cette logique reste isolée de React.
export function registerSocialPicker(picker: SocialPicker) {
  openPicker = picker;
}

const demoProfiles: Record<"google" | "facebook", SocialProfile[]> = {
  google: [
    {
      providerId: "google-sarra",
      name: "Sarra Demo",
      email: "sarra@example.com",
    },
    {
      providerId: "google-karim",
      name: "Karim Demo",
      email: "karim@example.com",
    },
  ],
  facebook: [
    {
      providerId: "facebook-amel",
      name: "Amel Demo",
      email: "amel@example.com",
    },
    {
      providerId: "facebook-yassine",
      name: "Yassine Demo",
      email: "yassine@example.com",
    },
  ],
};

async function demoSignIn(
  provider: "google" | "facebook",
): Promise<SocialProfile> {
  return new Promise((resolve, reject) => {
    if (!openPicker) {
      reject(new Error("Sélecteur social indisponible"));
      return;
    }
    openPicker(provider, (profile) => {
      if (profile) resolve(profile);
      else reject(new Error("Connexion social annulée"));
    });
  });
}

export async function signInWithGoogle(): Promise<SocialProfile> {
  const googleId = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID;
  if (googleId) {
    // Mode réel non requis dans cette démo: OAuth reste isolé pour une évolution future.
    throw new Error(
      "OAuth Google réel non configuré dans cette version de démonstration.",
    );
  }
  return demoSignIn("google");
}

export async function signInWithFacebook(): Promise<SocialProfile> {
  const facebookId = process.env.EXPO_PUBLIC_FACEBOOK_APP_ID;
  if (facebookId) {
    throw new Error(
      "OAuth Facebook réel non configuré dans cette version de démonstration.",
    );
  }
  return demoSignIn("facebook");
}

export function getDemoProfiles(provider: "google" | "facebook") {
  return demoProfiles[provider];
}
