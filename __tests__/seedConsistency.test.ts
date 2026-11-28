import { cloneSeedData } from "../src/data/seed";

describe("Seed enrichi", () => {
  test("seed cohérent, sans doublon ni candidature orpheline", () => {
    const { users, missions, applications } = cloneSeedData();
    const userIds = new Set(users.map((user) => user.id));
    const missionIds = new Set(missions.map((mission) => mission.id));

    expect(users.filter((user) => user.role === "client").length).toBe(4);
    expect(users.filter((user) => user.role === "freelance").length).toBe(6);
    expect(missions.length).toBeGreaterThanOrEqual(18);
    expect(missions.length).toBeLessThanOrEqual(22);

    const pairs = new Set<string>();
    applications.forEach((application) => {
      expect(missionIds.has(application.missionId)).toBe(true);
      expect(userIds.has(application.freelanceId)).toBe(true);
      const pair = `${application.missionId}:${application.freelanceId}`;
      expect(pairs.has(pair)).toBe(false);
      pairs.add(pair);
    });

    missions
      .filter((mission) => mission.status === "Attribuée")
      .forEach((mission) => {
        const missionApplications = applications.filter(
          (application) => application.missionId === mission.id,
        );
        expect(
          missionApplications.filter(
            (application) => application.status === "Acceptée",
          ).length,
        ).toBe(1);
        expect(
          missionApplications.filter(
            (application) =>
              application.status !== "Refusée" &&
              application.status !== "Acceptée",
          ).length,
        ).toBe(0);
      });

    expect(applications.length).toBeGreaterThanOrEqual(25);
    expect(applications.length).toBeLessThanOrEqual(35);
  });
});
