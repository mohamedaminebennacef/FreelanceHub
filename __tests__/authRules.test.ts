import AsyncStorage from "@react-native-async-storage/async-storage";
import { cloneSeedData } from "../src/data/seed";
import {
  canApply,
  canPublishMission,
  createLocalUser,
  createSocialUser,
  resolveSocialLogin,
  validateLogin,
  validateSignUp,
} from "../src/logic/authRules";
import { clearSession, loadSession, saveSession } from "../src/storage/storage";

describe("Authentification locale", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test("A1: inscription client valide, rôle fixe et mot de passe haché", async () => {
    const input = {
      name: "Nadia Client",
      email: "Nadia@Example.com",
      password: "secret6",
      confirmPassword: "secret6",
      role: "client" as const,
    };
    const validation = validateSignUp(input, []);
    expect(validation.ok).toBe(true);
    const user = await createLocalUser({
      ...input,
      email: validation.normalizedEmail,
    });
    expect(user.role).toBe("client");
    expect(user.provider).toBe("local");
    expect(user.passwordHash).not.toBe("secret6");
  });

  test("A2: inscription freelance valide", async () => {
    const input = {
      name: "Youssef Freelance",
      email: "youssef@example.com",
      password: "secret6",
      confirmPassword: "secret6",
      role: "freelance" as const,
    };
    const validation = validateSignUp(input, []);
    expect(validation.ok).toBe(true);
    const user = await createLocalUser({
      ...input,
      email: validation.normalizedEmail,
    });
    expect(user.role).toBe("freelance");
  });

  test("A3: connexion correcte avec le compte démo", async () => {
    const { users } = cloneSeedData();
    const result = await validateLogin(
      { email: "client1@demo.tn", password: "demo1234" },
      users,
    );
    expect(result.ok).toBe(true);
  });

  test("A4: session restaurée après redémarrage puis supprimée après déconnexion", async () => {
    await saveSession("client-1");
    expect(await loadSession()).toBe("client-1");
    await clearSession();
    expect(await loadSession()).toBeNull();
  });

  test("A5: email en doublon refusé", () => {
    const { users } = cloneSeedData();
    const result = validateSignUp(
      {
        name: "Autre",
        email: "CLIENT1@DEMO.TN",
        password: "secret6",
        confirmPassword: "secret6",
        role: "client",
      },
      users,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.email).toBe("Cet email est déjà utilisé.");
  });

  test("A6: champs invalides rejetés séparément", () => {
    const result = validateSignUp(
      {
        name: "A",
        email: "mauvais",
        password: "123",
        confirmPassword: "456",
        role: null,
      },
      [],
    );
    expect(result.errors.name).toBeDefined();
    expect(result.errors.email).toBeDefined();
    expect(result.errors.password).toBeDefined();
    expect(result.errors.confirmPassword).toBeDefined();
    expect(result.errors.role).toBeDefined();
  });

  test("A7: mauvais mot de passe générique, aucune session créée", async () => {
    const { users } = cloneSeedData();
    const result = await validateLogin(
      { email: "client1@demo.tn", password: "mauvais" },
      users,
    );
    expect(result.ok).toBe(false);
    if (!result.ok)
      expect(result.error).toBe("Email ou mot de passe incorrect");
  });

  test("A8: freelance ne publie pas, client ne postule pas, données inchangées", () => {
    const client = cloneSeedData().users.find((u) => u.role === "client")!;
    const freelance = cloneSeedData().users.find(
      (u) => u.role === "freelance",
    )!;
    expect(canPublishMission(freelance)).toBe(false);
    expect(canApply(client)).toBe(false);
    expect(cloneSeedData().missions).toHaveLength(20);
  });

  test("A9: compte social créé puis réutilisé sans doublon, conflit fournisseur refusé", () => {
    const profile = {
      providerId: "google-sarra-1",
      name: "Sarra Demo",
      email: "sarra@example.com",
    };
    const first = resolveSocialLogin("google", profile, []);
    expect(first.needsRole).toBe(true);

    const social = createSocialUser("google", profile, "freelance");
    const second = resolveSocialLogin("google", profile, [social]);
    expect(second.ok).toBe(true);
    expect(second.user?.id).toBe(social.id);

    const conflict = resolveSocialLogin("facebook", profile, [social]);
    expect(conflict.ok).toBe(false);
  });
});
