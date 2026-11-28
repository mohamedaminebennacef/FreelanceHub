import { cloneSeedData } from "../src/data/seed";
import {
  acceptApplication,
  createApplication,
  createMission,
  filterAndSortMissions,
  rejectApplication,
  validateApplication,
  validatePublishForm,
} from "../src/logic/missionRules";
import { PublishMissionInput, User } from "../src/models/types";

describe("Règles métier FreelanceHub", () => {
  test("T1: publication valide -> mission créée avec statut Ouverte", () => {
    const input: PublishMissionInput = {
      title: "Création landing page",
      description: "Landing page responsive",
      skills: "react, css",
      budget: "1000",
      deadline: "2026-12-31",
    };

    const validation = validatePublishForm(input);
    expect(validation.ok).toBe(true);

    const mission = createMission(input, "client-1", 1000);
    expect(mission.status).toBe("Ouverte");
    expect(mission.clientId).toBe("client-1");
    expect(mission.skills).toEqual(["react", "css"]);
  });

  test("T2: recherche + filtre compétence/budget + tri -> ordre correct", () => {
    const { missions } = cloneSeedData();

    const result = filterAndSortMissions(missions, {
      keyword: "application",
      skill: "react native",
      minBudget: "2000",
      sortBy: "budget",
    });

    expect(result.length).toBeGreaterThan(0);
    expect(result[0].budget).toBeGreaterThanOrEqual(2000);
    expect(result[0].skills).toContain("React Native");
    expect(
      result.every(
        (m) =>
          m.title.toLowerCase().includes("application") ||
          m.description.toLowerCase().includes("application"),
      ),
    ).toBe(true);

    const budgets = result.map((m) => m.budget);
    const sortedBudgets = [...budgets].sort((a, b) => b - a);
    expect(budgets).toEqual(sortedBudgets);
  });

  test("T3: candidature valide -> créée avec statut En attente", () => {
    const { missions, applications } = cloneSeedData();
    const mission = missions.find((m) => m.id === "mission-11");
    expect(mission).toBeDefined();

    const validation = validateApplication({
      mission: mission!,
      applications,
      freelanceId: "free-1",
      message: "Je peux commencer immédiatement.",
      proposedRate: "880",
    });

    expect(validation.ok).toBe(true);

    const application = createApplication({
      missionId: mission!.id,
      freelanceId: "free-1",
      message: "Je peux commencer immédiatement.",
      proposedRate: "880",
      now: 42,
    });

    expect(application.status).toBe("En attente");
    expect(application.proposedRate).toBe(880);
  });

  test("T5: publication invalide (champ vide ou budget négatif/non numérique) -> rejet", () => {
    const emptyField = validatePublishForm({
      title: "",
      description: "x",
      skills: "react",
      budget: "100",
      deadline: "2026-12-30",
    });

    const negativeBudget = validatePublishForm({
      title: "Titre",
      description: "Desc",
      skills: "react",
      budget: "-5",
      deadline: "2026-12-30",
    });

    const textBudget = validatePublishForm({
      title: "Titre",
      description: "Desc",
      skills: "react",
      budget: "abc",
      deadline: "2026-12-30",
    });

    expect(emptyField.ok).toBe(false);
    expect(negativeBudget.ok).toBe(false);
    expect(textBudget.ok).toBe(false);
  });

  test("T6: candidature dupliquée ou mission attribuée -> rejet", () => {
    const { missions, applications } = cloneSeedData();
    const mission = missions.find((m) => m.id === "mission-1");
    expect(mission).toBeDefined();

    const duplicate = validateApplication({
      mission: mission!,
      applications,
      freelanceId: "free-1",
      message: "Nouvelle proposition",
      proposedRate: "2000",
    });

    const alreadyAssigned = validateApplication({
      mission: { ...mission!, status: "Attribuée" },
      applications,
      freelanceId: "free-2",
      message: "Je postule",
      proposedRate: "1900",
    });

    expect(duplicate.ok).toBe(false);
    expect(alreadyAssigned.ok).toBe(false);
  });

  test("T7: accepter une candidature -> mission attribuée, choisie acceptée, autres refusées", () => {
    const { missions, applications } = cloneSeedData();
    const mission = missions.find((m) => m.id === "mission-1");
    expect(mission).toBeDefined();

    const appA = applications.find((a) => a.id === "app-1");
    const appB = {
      ...createApplication({
        missionId: "mission-1",
        freelanceId: "free-2",
        message: "Je propose un meilleur délai.",
        proposedRate: "2050",
        now: 100,
      }),
      id: "app-extra",
    };

    const result = acceptApplication({
      mission: mission!,
      selectedApplication: appA!,
      applications: [...applications, appB],
      currentClient: {
        id: mission!.clientId,
        name: "Client",
        email: "client@demo.tn",
        role: "client",
        provider: "local",
        createdAt: 1,
      },
    });

    expect(result.ok).toBe(true);
    expect(result.mission?.status).toBe("Attribuée");

    const accepted = result.applications?.find((a) => a.id === appA!.id);
    const refused = result.applications?.find((a) => a.id === "app-extra");

    expect(accepted?.status).toBe("Acceptée");
    expect(refused?.status).toBe("Refusée");
  });

  test("T8: deuxième acceptation ou mauvais client -> rejet", () => {
    const { missions, applications } = cloneSeedData();
    const mission = missions.find((m) => m.id === "mission-1");
    const appA = applications.find((a) => a.id === "app-1");

    const wrongClient = acceptApplication({
      mission: mission!,
      selectedApplication: appA!,
      applications,
      currentClient: {
        id: "client-999",
        name: "Intrus",
        email: "intrus@demo.tn",
        role: "client",
        provider: "local",
        createdAt: 1,
      },
    });

    const secondAccept = acceptApplication({
      mission: { ...mission!, status: "Attribuée" },
      selectedApplication: appA!,
      applications,
      currentClient: {
        id: mission!.clientId,
        name: "Client",
        email: "client@demo.tn",
        role: "client",
        provider: "local",
        createdAt: 1,
      },
    });

    expect(wrongClient.ok).toBe(false);
    expect(secondAccept.ok).toBe(false);
  });

  test("T9: client propriétaire peut refuser une candidature", () => {
    const { missions, applications } = cloneSeedData();
    const mission = missions.find((item) => item.id === "mission-9")!;
    const candidate = applications.find(
      (item) => item.missionId === mission.id && item.status === "En attente",
    )!;
    const client = cloneSeedData().users.find(
      (item) => item.id === mission.clientId,
    )!;

    const result = rejectApplication({
      mission,
      selectedApplication: candidate,
      applications,
      currentClient: client,
    });

    expect(result.ok).toBe(true);
    expect(
      result.applications?.find((item) => item.id === candidate.id)?.status,
    ).toBe("Refusée");
    expect(missions.find((item) => item.id === mission.id)?.status).toBe(
      "Ouverte",
    );
  });
});
