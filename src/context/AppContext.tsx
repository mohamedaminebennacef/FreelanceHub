import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { cloneSeedData, SeedData } from "../data/seed";
import {
  acceptApplication,
  createApplication,
  createMission,
  filterAndSortMissions,
  MissionFilters,
  rejectApplication,
  validateApplication,
  validatePublishForm,
} from "../logic/missionRules";
import {
  Application,
  ApplyInput,
  Mission,
  PublishMissionInput,
  RuleResult,
  User,
} from "../models/types";
import {
  loadAppData,
  resetToSeedData,
  saveAppData,
  loadSession,
  saveSession,
  clearSession,
} from "../storage/storage";
import {
  createLocalUser,
  validateLogin,
  validateSignUp,
  SignUpInput,
  clientPermissionError,
  freelancePermissionError,
  createSocialUser,
  canAcceptApplication,
  canPublishMission,
  canApply,
} from "../logic/authRules";

interface AppContextValue {
  users: User[];
  currentUser: User | null;
  missions: Mission[];
  applications: Application[];
  isLoading: boolean;
  storageMessage: string | null;
  selectUser: (userId: string) => Promise<void>;
  publishMission: (input: PublishMissionInput) => Promise<RuleResult>;
  applyToMission: (missionId: string, input: ApplyInput) => Promise<RuleResult>;
  acceptMissionApplication: (
    missionId: string,
    applicationId: string,
  ) => Promise<RuleResult>;
  rejectMissionApplication: (
    missionId: string,
    applicationId: string,
  ) => Promise<RuleResult>;
  resetDemoData: () => Promise<RuleResult>;
  clearStorageMessage: () => void;
  getFilteredMissions: (filters: MissionFilters) => Mission[];
  signUp: (
    input: SignUpInput,
  ) => Promise<RuleResult & { errors?: Record<string, string> }>;
  logIn: (email: string, password: string) => Promise<RuleResult>;
  logInWithProvider: (
    provider: "google" | "facebook",
    profile: { providerId: string; name: string; email: string },
  ) => Promise<RuleResult & { needsRole?: boolean }>;
  completeSocialSignUp: (
    provider: "google" | "facebook",
    profile: { providerId: string; name: string; email: string },
    role: import("../models/types").UserRole,
  ) => Promise<RuleResult>;
  logOut: () => Promise<RuleResult>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

async function persistState(
  users: User[],
  currentUser: User | null,
  missions: Mission[],
  applications: Application[],
): Promise<RuleResult> {
  if (!currentUser) {
    return { ok: true };
  }

  const payload: SeedData = {
    users,
    currentUserId: currentUser.id,
    missions,
    applications,
  };

  const saveResult = await saveAppData(payload);
  if (!saveResult.ok) {
    return { ok: false, error: saveResult.error };
  }
  return { ok: true };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [storageMessage, setStorageMessage] = useState<string | null>(null);

  useEffect(() => {
    const bootstrap = async () => {
      setIsLoading(true);
      const loaded = await loadAppData();
      const sessionUserId = await loadSession();

      if (!loaded) {
        const seed = cloneSeedData();
        setUsers(seed.users);
        setMissions(seed.missions);
        setApplications(seed.applications);
        setCurrentUser(null);
        await saveAppData(seed);
        setIsLoading(false);
        return;
      }

      setUsers(loaded.users);
      setMissions(loaded.missions);
      setApplications(loaded.applications);
      setCurrentUser(
        sessionUserId
          ? (loaded.users.find((user) => user.id === sessionUserId) ?? null)
          : null,
      );
      setIsLoading(false);
    };

    void bootstrap();
  }, []);

  const selectUser = async (userId: string) => {
    const selected = users.find((u) => u.id === userId);
    if (!selected) {
      return;
    }
    setCurrentUser(selected);
    await saveSession(selected.id);

    const saveResult = await persistState(
      users,
      selected,
      missions,
      applications,
    );
    if (!saveResult.ok) {
      setStorageMessage(saveResult.error ?? "Erreur de sauvegarde locale.");
    }
  };

  const publishMission = async (
    input: PublishMissionInput,
  ): Promise<RuleResult> => {
    if (!currentUser || !canPublishMission(currentUser)) {
      return clientPermissionError(currentUser);
    }

    const validation = validatePublishForm(input);
    if (!validation.ok) {
      return validation;
    }

    const newMission = createMission(input, currentUser.id);
    const nextMissions = [newMission, ...missions];
    setMissions(nextMissions);

    const saveResult = await persistState(
      users,
      currentUser,
      nextMissions,
      applications,
    );
    if (!saveResult.ok) {
      setStorageMessage(saveResult.error ?? "Erreur de sauvegarde locale.");
      return { ok: false, error: saveResult.error };
    }

    return { ok: true };
  };

  const applyToMission = async (
    missionId: string,
    input: ApplyInput,
  ): Promise<RuleResult> => {
    if (!currentUser || !canApply(currentUser)) {
      return freelancePermissionError(currentUser);
    }

    const mission = missions.find((m) => m.id === missionId);
    if (!mission) {
      return { ok: false, error: "Mission introuvable." };
    }

    const validation = validateApplication({
      mission,
      applications,
      freelanceId: currentUser.id,
      message: input.message,
      proposedRate: input.proposedRate,
    });

    if (!validation.ok) {
      return validation;
    }

    const newApplication = createApplication({
      missionId,
      freelanceId: currentUser.id,
      message: input.message,
      proposedRate: input.proposedRate,
    });

    const nextApplications = [newApplication, ...applications];
    setApplications(nextApplications);

    const saveResult = await persistState(
      users,
      currentUser,
      missions,
      nextApplications,
    );
    if (!saveResult.ok) {
      setStorageMessage(saveResult.error ?? "Erreur de sauvegarde locale.");
      return { ok: false, error: saveResult.error };
    }

    return { ok: true };
  };

  const acceptMissionApplication = async (
    missionId: string,
    applicationId: string,
  ): Promise<RuleResult> => {
    if (!currentUser) {
      return { ok: false, error: "Utilisateur non sélectionné." };
    }

    const mission = missions.find((item) => item.id === missionId);
    if (!mission) {
      return { ok: false, error: "Mission introuvable." };
    }

    const selectedApplication = applications.find(
      (item) => item.id === applicationId,
    );
    if (!selectedApplication) {
      return { ok: false, error: "Candidature introuvable." };
    }

    if (!canAcceptApplication(currentUser, mission)) {
      return {
        ok: false,
        error: "Seul le client propriétaire peut accepter une candidature",
      };
    }

    const result = acceptApplication({
      mission,
      selectedApplication,
      applications,
      currentClient: currentUser,
    });

    if (!result.ok || !result.mission || !result.applications) {
      return { ok: false, error: result.error };
    }

    const nextMissions = missions.map((item) =>
      item.id === result.mission?.id ? result.mission : item,
    );
    setMissions(nextMissions);
    setApplications(result.applications);

    const saveResult = await persistState(
      users,
      currentUser,
      nextMissions,
      result.applications,
    );
    if (!saveResult.ok) {
      setStorageMessage(saveResult.error ?? "Erreur de sauvegarde locale.");
      return { ok: false, error: saveResult.error };
    }

    return { ok: true };
  };

  const rejectMissionApplication = async (
    missionId: string,
    applicationId: string,
  ): Promise<RuleResult> => {
    if (!currentUser) {
      return { ok: false, error: "Utilisateur non sélectionné." };
    }

    const mission = missions.find((item) => item.id === missionId);
    if (!mission) {
      return { ok: false, error: "Mission introuvable." };
    }

    const selectedApplication = applications.find(
      (item) => item.id === applicationId,
    );
    if (!selectedApplication) {
      return { ok: false, error: "Candidature introuvable." };
    }

    if (!canAcceptApplication(currentUser, mission)) {
      return {
        ok: false,
        error: "Seul le client propriétaire peut rejeter une candidature",
      };
    }

    const result = rejectApplication({
      mission,
      selectedApplication,
      applications,
      currentClient: currentUser,
    });

    if (!result.ok || !result.applications) {
      return { ok: false, error: result.error };
    }

    setApplications(result.applications);

    const saveResult = await persistState(
      users,
      currentUser,
      missions,
      result.applications,
    );
    if (!saveResult.ok) {
      setStorageMessage(saveResult.error ?? "Erreur de sauvegarde locale.");
      return { ok: false, error: saveResult.error };
    }

    return { ok: true };
  };

  const resetDemoData = async (): Promise<RuleResult> => {
    const { result, data } = await resetToSeedData();

    setUsers(data.users);
    setMissions(data.missions);
    setApplications(data.applications);
    setCurrentUser(null);
    await clearSession();

    if (!result.ok) {
      setStorageMessage(result.error ?? "Erreur de sauvegarde locale.");
      return { ok: false, error: result.error };
    }

    return { ok: true };
  };

  const getFilteredMissions = (filters: MissionFilters): Mission[] =>
    filterAndSortMissions(
      missions.filter(
        (m) => m.status === "Ouverte" || m.status === "Attribuée",
      ),
      filters,
    );

  const signUp = async (
    input: SignUpInput,
  ): Promise<RuleResult & { errors?: Record<string, string> }> => {
    const validation = validateSignUp(input, users);
    if (!validation.ok)
      return { ok: false, errors: validation.errors as Record<string, string> };
    if (!input.role) return { ok: false, error: "Choisissez un rôle." };

    const user = await createLocalUser({
      name: input.name,
      email: validation.normalizedEmail,
      password: input.password,
      role: input.role,
    });
    const nextUsers = [...users, user];
    setUsers(nextUsers);
    setCurrentUser(user);

    const dataResult = await saveAppData({
      users: nextUsers,
      currentUserId: user.id,
      missions,
      applications,
    });
    const sessionResult = await saveSession(user.id);
    if (!dataResult.ok || !sessionResult.ok)
      return { ok: false, error: dataResult.error ?? sessionResult.error };
    return { ok: true };
  };

  const logIn = async (
    email: string,
    password: string,
  ): Promise<RuleResult> => {
    const result = await validateLogin({ email, password }, users);
    if (!result.ok) return { ok: false, error: result.error };

    setCurrentUser(result.user);
    const dataResult = await saveAppData({
      users,
      currentUserId: result.user.id,
      missions,
      applications,
    });
    const sessionResult = await saveSession(result.user.id);
    return dataResult.ok && sessionResult.ok
      ? { ok: true }
      : { ok: false, error: dataResult.error ?? sessionResult.error };
  };

  const logInWithProvider = async (
    provider: "google" | "facebook",
    profile: { providerId: string; name: string; email: string },
  ): Promise<RuleResult & { needsRole?: boolean }> => {
    const normalizedEmail = profile.email.trim().toLowerCase();
    const matchingProvider = users.find(
      (user) =>
        user.email?.toLowerCase() === normalizedEmail &&
        user.provider === provider,
    );
    if (matchingProvider) {
      setCurrentUser(matchingProvider);
      await saveSession(matchingProvider.id);
      await saveAppData({
        users,
        currentUserId: matchingProvider.id,
        missions,
        applications,
      });
      return { ok: true };
    }

    const sameEmail = users.find(
      (user) => user.email?.toLowerCase() === normalizedEmail,
    );
    if (sameEmail) {
      const providerName =
        sameEmail.provider === "local" ? "local" : sameEmail.provider;
      return {
        ok: false,
        error: `Cet email est déjà utilisé avec un compte ${providerName}.`,
      };
    }

    return { ok: true, needsRole: true };
  };

  const completeSocialSignUp = async (
    provider: "google" | "facebook",
    profile: { providerId: string; name: string; email: string },
    role: import("../models/types").UserRole,
  ): Promise<RuleResult> => {
    if (role !== "client" && role !== "freelance") {
      return { ok: false, error: "Choisissez un rôle." };
    }

    const normalizedEmail = profile.email.trim().toLowerCase();
    const conflict = users.find(
      (user) =>
        user.email.toLowerCase() === normalizedEmail &&
        user.provider !== provider,
    );
    if (conflict) {
      return {
        ok: false,
        error: `Cet email est déjà utilisé avec un compte ${conflict.provider === "local" ? "local" : conflict.provider}.`,
      };
    }

    const existing = users.find(
      (user) =>
        user.email.toLowerCase() === normalizedEmail &&
        user.provider === provider,
    );
    if (existing) {
      setCurrentUser(existing);
      await saveSession(existing.id);
      return { ok: true };
    }

    const user = createSocialUser(provider, profile, role);
    const nextUsers = [...users, user];
    setUsers(nextUsers);
    setCurrentUser(user);

    const dataResult = await saveAppData({
      users: nextUsers,
      currentUserId: user.id,
      missions,
      applications,
    });
    const sessionResult = await saveSession(user.id);
    return dataResult.ok && sessionResult.ok
      ? { ok: true }
      : { ok: false, error: dataResult.error ?? sessionResult.error };
  };

  const logOut = async (): Promise<RuleResult> => {
    setCurrentUser(null);
    const result = await clearSession();
    return result.ok ? { ok: true } : { ok: false, error: result.error };
  };

  const value = useMemo(
    () => ({
      users,
      currentUser,
      missions,
      applications,
      isLoading,
      storageMessage,
      selectUser,
      publishMission,
      applyToMission,
      acceptMissionApplication,
      rejectMissionApplication,
      resetDemoData,
      clearStorageMessage: () => setStorageMessage(null),
      getFilteredMissions,
      signUp,
      logIn,
      logInWithProvider,
      logOut,
      completeSocialSignUp,
    }),
    [users, currentUser, missions, applications, isLoading, storageMessage],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error(
      "useAppContext doit être utilisé à l'intérieur de AppProvider",
    );
  }
  return context;
}
