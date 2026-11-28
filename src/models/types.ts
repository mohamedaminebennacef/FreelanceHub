export type UserRole = "client" | "freelance";

export type MissionStatus = "Ouverte" | "Attribuée";
export type ApplicationStatus = "En attente" | "Acceptée" | "Refusée";

export type AuthProvider = "local" | "google" | "facebook";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  // Le rôle est choisi à la création et reste fixe pour tout le compte.
  provider: AuthProvider;
  passwordHash?: string;
  salt?: string;
  createdAt: number;
  bio?: string;
  city?: string;
  skills?: string[];
}

export interface Mission {
  id: string;
  clientId: string;
  title: string;
  description: string;
  skills: string[];
  budget: number;
  deadline: string;
  status: MissionStatus;
  createdAt: number;
  category?:
    | "Développement"
    | "Design"
    | "Rédaction"
    | "Marketing"
    | "Vidéo"
    | "Traduction"
    | "Saisie";
  experienceLevel?: "Débutant" | "Intermédiaire" | "Expert";
  location?: string;
}

export interface Application {
  id: string;
  missionId: string;
  freelanceId: string;
  message: string;
  proposedRate: number;
  status: ApplicationStatus;
  createdAt: number;
}

export interface PublishMissionInput {
  title: string;
  description: string;
  skills: string;
  budget: string;
  deadline: string;
}

export interface ApplyInput {
  message: string;
  proposedRate: string;
}

export interface RuleResult {
  ok: boolean;
  error?: string;
}

export interface Session {
  userId: string | null;
}
