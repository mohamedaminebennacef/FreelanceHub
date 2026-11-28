import AsyncStorage from "@react-native-async-storage/async-storage";
import { cloneSeedData, SeedData } from "../data/seed";

const STORAGE_KEY = "@freelancehub:data";
const SESSION_KEY = "@freelancehub:session";
const SEED_VERSION_KEY = "@freelancehub:seed-version";

// Une version différente déclenche un seul réensemencement sur l'appareil.
export const SEED_VERSION = 2;

export interface StorageResult {
  ok: boolean;
  error?: string;
}

export async function loadAppData(): Promise<SeedData | null> {
  try {
    const [raw, storedVersion] = await AsyncStorage.multiGet([
      STORAGE_KEY,
      SEED_VERSION_KEY,
    ]);

    const storedData = raw[1];
    const dataVersion = storedVersion[1] ? Number(storedVersion[1]) : 0;

    // Ancienne version ou aucune version : remplacement unique par le nouveau seed.
    if (!storedData || dataVersion !== SEED_VERSION) {
      const seed = cloneSeedData();
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      await AsyncStorage.setItem(SEED_VERSION_KEY, String(SEED_VERSION));
      return seed;
    }

    const parsed = JSON.parse(storedData) as SeedData;
    if (!parsed.users || !parsed.missions || !parsed.applications) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export async function saveAppData(data: SeedData): Promise<StorageResult> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    await AsyncStorage.setItem(SEED_VERSION_KEY, String(SEED_VERSION));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Impossible d'enregistrer les données localement.",
    };
  }
}

export async function resetToSeedData(): Promise<{
  result: StorageResult;
  data: SeedData;
}> {
  const data = cloneSeedData();
  const result = await saveAppData(data);
  return { result, data };
}

export async function clearStorageForTests(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
  await AsyncStorage.removeItem(SESSION_KEY);
  await AsyncStorage.removeItem(SEED_VERSION_KEY);
}

export async function saveSession(
  userId: string | null,
): Promise<StorageResult> {
  try {
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ userId }));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Impossible d'enregistrer la session localement.",
    };
  }
}

export async function loadSession(): Promise<string | null> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as { userId?: string | null };
    return session.userId ?? null;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<StorageResult> {
  return saveSession(null);
}
