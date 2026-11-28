export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  SignUp: undefined;
  ChooseRole: {
    provider: "google" | "facebook";
    profile: { providerId: string; name: string; email: string };
  };
};

export type RootStackParamList = {
  ClientTabs: undefined;
  FreelanceTabs: undefined;
  MissionDetail: { missionId: string };
  PublishMission: undefined;
  Apply: { missionId: string };
};

export type MainTabParamList = {
  MissionList: undefined;
  PublishMission: undefined;
  MyApplications: undefined;
  ProfileTab: undefined;
};
