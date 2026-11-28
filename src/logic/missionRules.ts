import {
  Application,
  Mission,
  PublishMissionInput,
  User,
} from "../models/types";

export interface ValidationResult {
  ok: boolean;
  error?: string;
}

export interface MissionFilters {
  keyword: string;
  skill: string;
  minBudget: string;
  sortBy: "date" | "budget";
}

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

function parsePositiveNumber(raw: string): number | null {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

export function parseSkills(rawSkills: string): string[] {
  return rawSkills
    .split(",")
    .map((skill) => normalizeText(skill))
    .filter(
      (skill, index, array) =>
        skill.length > 0 && array.indexOf(skill) === index,
    );
}

// Valide les champs du formulaire de publication côté métier (pas de React ici).
export function validatePublishForm(
  input: PublishMissionInput,
): ValidationResult {
  if (!input.title.trim()) {
    return { ok: false, error: "Le titre est obligatoire." };
  }
  if (!input.description.trim()) {
    return { ok: false, error: "La description est obligatoire." };
  }
  if (!input.skills.trim()) {
    return { ok: false, error: "Les compétences sont obligatoires." };
  }
  if (!input.deadline.trim()) {
    return { ok: false, error: "Le délai est obligatoire." };
  }

  const budget = parsePositiveNumber(input.budget);
  if (budget === null) {
    return { ok: false, error: "Le budget doit être un nombre positif." };
  }

  const skills = parseSkills(input.skills);
  if (skills.length === 0) {
    return { ok: false, error: "Ajoutez au moins une compétence valide." };
  }

  return { ok: true };
}

export function createMission(
  input: PublishMissionInput,
  clientId: string,
  now = Date.now(),
): Mission {
  return {
    id: `mission-${now}-${Math.floor(Math.random() * 10000)}`,
    clientId,
    title: input.title.trim(),
    description: input.description.trim(),
    skills: parseSkills(input.skills),
    budget: Number(input.budget),
    deadline: input.deadline.trim(),
    status: "Ouverte",
    createdAt: now,
  };
}

// Applique recherche + filtres + tri. Les entrées invalides ne cassent jamais l'exécution.
export function filterAndSortMissions(
  missions: Mission[],
  filters: MissionFilters,
): Mission[] {
  const keyword = normalizeText(filters.keyword);
  const skill = normalizeText(filters.skill);
  const minBudget = Number(filters.minBudget);
  const hasMinBudget = Number.isFinite(minBudget) && minBudget > 0;

  const filtered = missions.filter((mission) => {
    const matchesKeyword =
      !keyword ||
      normalizeText(mission.title).includes(keyword) ||
      normalizeText(mission.description).includes(keyword);

    const matchesSkill =
      !skill || mission.skills.some((item) => normalizeText(item) === skill);
    const matchesMinBudget = !hasMinBudget || mission.budget >= minBudget;

    return matchesKeyword && matchesSkill && matchesMinBudget;
  });

  const sorted = [...filtered];
  if (filters.sortBy === "budget") {
    sorted.sort((a, b) => b.budget - a.budget || b.createdAt - a.createdAt);
  } else {
    sorted.sort((a, b) => b.createdAt - a.createdAt);
  }

  return sorted;
}

export function validateApplication(params: {
  mission: Mission;
  applications: Application[];
  freelanceId: string;
  message: string;
  proposedRate: string;
}): ValidationResult {
  const { mission, applications, freelanceId, message, proposedRate } = params;

  if (mission.status === "Attribuée") {
    return { ok: false, error: "Cette mission est déjà attribuée." };
  }

  const duplicate = applications.some(
    (item) => item.missionId === mission.id && item.freelanceId === freelanceId,
  );
  if (duplicate) {
    return { ok: false, error: "Vous avez déjà postulé à cette mission." };
  }

  if (!message.trim()) {
    return { ok: false, error: "Le message est obligatoire." };
  }

  const parsedRate = parsePositiveNumber(proposedRate);
  if (parsedRate === null) {
    return {
      ok: false,
      error: "Le tarif proposé doit être un nombre positif.",
    };
  }

  return { ok: true };
}

export function createApplication(params: {
  missionId: string;
  freelanceId: string;
  message: string;
  proposedRate: string;
  now?: number;
}): Application {
  const now = params.now ?? Date.now();
  return {
    id: `app-${now}-${Math.floor(Math.random() * 10000)}`,
    missionId: params.missionId,
    freelanceId: params.freelanceId,
    message: params.message.trim(),
    proposedRate: Number(params.proposedRate),
    status: "En attente",
    createdAt: now,
  };
}

export interface AcceptApplicationResult {
  ok: boolean;
  error?: string;
  mission?: Mission;
  applications?: Application[];
}

// Règle centrale: un seul choix possible. Les autres candidatures passent automatiquement à Refusée.
export function acceptApplication(params: {
  mission: Mission;
  selectedApplication: Application;
  applications: Application[];
  currentClient: User;
}): AcceptApplicationResult {
  const { mission, selectedApplication, applications, currentClient } = params;

  if (currentClient.role !== "client") {
    return {
      ok: false,
      error: "Seul un client peut accepter une candidature.",
    };
  }
  if (mission.clientId !== currentClient.id) {
    return {
      ok: false,
      error: "Vous ne pouvez gérer que vos propres missions.",
    };
  }
  if (mission.status === "Attribuée") {
    return { ok: false, error: "Cette mission est déjà attribuée." };
  }
  if (selectedApplication.missionId !== mission.id) {
    return { ok: false, error: "Candidature invalide pour cette mission." };
  }

  const missionApplications = applications.filter(
    (item) => item.missionId === mission.id,
  );
  const selectedExists = missionApplications.some(
    (item) => item.id === selectedApplication.id,
  );
  if (!selectedExists) {
    return { ok: false, error: "La candidature sélectionnée est introuvable." };
  }

  const updatedMission: Mission = {
    ...mission,
    status: "Attribuée",
  };

  const updatedApplications = applications.map((item) => {
    if (item.missionId !== mission.id) {
      return item;
    }

    if (item.id === selectedApplication.id) {
      return { ...item, status: "Acceptée" as const };
    }

    return { ...item, status: "Refusée" as const };
  });

  return {
    ok: true,
    mission: updatedMission,
    applications: updatedApplications,
  };
}

export interface RejectApplicationResult {
  ok: boolean;
  error?: string;
  applications?: Application[];
}

// Refuse une seule candidature en attente; réservé au client propriétaire.
export function rejectApplication(params: {
  mission: Mission;
  selectedApplication: Application;
  applications: Application[];
  currentClient: User;
}): RejectApplicationResult {
  const { mission, selectedApplication, applications, currentClient } = params;

  if (currentClient.role !== "client") {
    return { ok: false, error: "Seul un client peut refuser une candidature." };
  }
  if (mission.clientId !== currentClient.id) {
    return {
      ok: false,
      error: "Vous ne pouvez gérer que vos propres missions.",
    };
  }
  if (mission.status === "Attribuée") {
    return { ok: false, error: "Cette mission est déjà attribuée." };
  }
  if (selectedApplication.missionId !== mission.id) {
    return { ok: false, error: "Candidature invalide pour cette mission." };
  }
  if (selectedApplication.status !== "En attente") {
    return { ok: false, error: "Cette candidature ne peut plus être refusée." };
  }

  const exists = applications.some(
    (item) => item.id === selectedApplication.id,
  );
  if (!exists) {
    return { ok: false, error: "Candidature introuvable." };
  }

  return {
    ok: true,
    applications: applications.map((item) =>
      item.id === selectedApplication.id
        ? { ...item, status: "Refusée" as const }
        : item,
    ),
  };
}
