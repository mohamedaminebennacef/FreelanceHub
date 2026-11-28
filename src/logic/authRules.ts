import * as Crypto from "expo-crypto";
import {
  AuthProvider,
  Mission,
  RuleResult,
  User,
  UserRole,
} from "../models/types";

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: UserRole | null;
}

export interface SignUpErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  role?: string;
}

// Cette fonction utilise uniquement des règles locales simples pour la démonstration.
export function validateSignUp(input: SignUpInput, existingUsers: User[]) {
  const errors: SignUpErrors = {};
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (name.length < 2)
    errors.name = "Le nom doit contenir au moins 2 caractères.";
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "Adresse email invalide.";
  if (existingUsers.some((user) => user.email?.toLowerCase() === email)) {
    errors.email = "Cet email est déjà utilisé.";
  }
  if (input.password.length < 6)
    errors.password = "Le mot de passe doit contenir au moins 6 caractères.";
  if (input.confirmPassword !== input.password)
    errors.confirmPassword = "Les mots de passe ne correspondent pas.";
  if (input.role !== "client" && input.role !== "freelance")
    errors.role = "Choisissez un rôle.";

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    normalizedEmail: email,
  };
}

// Démo uniquement : le sel + le mot de passe sont hachés avec SHA-256.
// Cette méthode n'offre pas la sécurité d'un vrai système avec PBKDF2/bcrypt.
export async function hashPassword(
  password: string,
  salt: string,
): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    salt + password,
  );
}

export async function generateSalt(): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${Date.now()}-${Math.random()}`,
  );
}

export async function createLocalUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  id?: string;
  now?: number;
}): Promise<User> {
  const salt = await generateSalt();
  const passwordHash = await hashPassword(input.password, salt);
  const now = input.now ?? Date.now();
  return {
    id: input.id ?? `user-${now}-${Math.floor(Math.random() * 10000)}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    role: input.role,
    provider: "local",
    passwordHash,
    salt,
    createdAt: now,
  };
}

export function createSocialUser(
  provider: "google" | "facebook",
  profile: {
    providerId: string;
    name: string;
    email: string;
  },
  role: UserRole,
  now = Date.now(),
  id?: string,
): User {
  return {
    id: id ?? `${provider}-${now}-${profile.providerId}`,
    name: profile.name,
    email: profile.email.trim().toLowerCase(),
    role,
    provider,
    createdAt: now,
  };
}

// Login générique : ne révèle jamais si l'email existe ou si le mot de passe est faux.
export async function validateLogin(
  input: { email: string; password: string },
  users: User[],
) {
  const email = input.email.trim().toLowerCase();
  const user = users.find(
    (item) => item.email?.toLowerCase() === email && item.provider === "local",
  );
  if (!user?.salt || !user.passwordHash)
    return { ok: false as const, error: "Email ou mot de passe incorrect" };
  const hash = await hashPassword(input.password, user.salt);
  if (hash !== user.passwordHash)
    return { ok: false as const, error: "Email ou mot de passe incorrect" };
  return { ok: true as const, user };
}

export function canPublishMission(user: User | null): boolean {
  return user?.role === "client";
}

export function canApply(user: User | null): boolean {
  return user?.role === "freelance";
}

export function canAcceptApplication(
  user: User | null,
  mission: Mission,
): boolean {
  return user?.role === "client" && mission.clientId === user.id;
}

export function clientPermissionError(user: User | null): RuleResult {
  return canPublishMission(user)
    ? { ok: true }
    : { ok: false, error: "Action réservée aux clients" };
}

export function freelancePermissionError(user: User | null): RuleResult {
  return canApply(user)
    ? { ok: true }
    : { ok: false, error: "Action réservée aux freelances" };
}

export function resolveSocialLogin(
  provider: "google" | "facebook",
  profile: { providerId: string; name: string; email: string },
  users: User[],
): RuleResult & { user?: User; needsRole?: boolean } {
  const email = profile.email.trim().toLowerCase();
  const existing = users.find(
    (user) => user.email.toLowerCase() === email && user.provider === provider,
  );
  if (existing) return { ok: true, user: existing };

  const conflict = users.find((user) => user.email.toLowerCase() === email);
  if (conflict) {
    const providerName =
      conflict.provider === "local" ? "local" : conflict.provider;
    return {
      ok: false,
      error: `Cet email est déjà utilisé avec un compte ${providerName}.`,
    };
  }

  return { ok: true, needsRole: true };
}
