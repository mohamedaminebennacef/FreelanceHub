import AsyncStorage from "@react-native-async-storage/async-storage";
import { cloneSeedData } from "../src/data/seed";
import {
  clearStorageForTests,
  loadAppData,
  saveAppData,
  SEED_VERSION,
} from "../src/storage/storage";

describe("Persistance locale", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test("T4: données sauvegardées restaurées après redémarrage simulé", async () => {
    const seed = cloneSeedData();

    const saveResult = await saveAppData(seed);
    expect(saveResult.ok).toBe(true);

    const restored = await loadAppData();
    expect(restored).not.toBeNull();
    expect(restored?.currentUserId).toBe(seed.currentUserId);
    expect(restored?.missions.length).toBe(seed.missions.length);
    expect(restored?.applications.length).toBe(seed.applications.length);

    await clearStorageForTests();
  });

  test("migration: ancienne version remplacée, même version conservée", async () => {
    const seed = cloneSeedData();

    await AsyncStorage.setItem("@freelancehub:data", JSON.stringify(seed));
    await AsyncStorage.setItem(
      "@freelancehub:seed-version",
      String(SEED_VERSION - 1),
    );
    const migrated = await loadAppData();
    expect(migrated?.missions.length).toBe(seed.missions.length);
    expect(await AsyncStorage.getItem("@freelancehub:seed-version")).toBe(
      String(SEED_VERSION),
    );

    const custom = cloneSeedData();
    custom.missions = [
      {
        ...custom.missions[0],
        title: "Mission locale conservée",
      },
    ];
    await saveAppData(custom);
    const restored = await loadAppData();
    expect(restored?.missions[0].title).toBe("Mission locale conservée");
  });
});
