import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useAppContext } from "../context/AppContext";
import { theme } from "../theme";
import {
  AuthStackParamList,
  MainTabParamList,
  RootStackParamList,
} from "./types";
import { WelcomeScreen } from "../screens/WelcomeScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { SignUpScreen } from "../screens/SignUpScreen";
import { ChooseRoleScreen } from "../screens/ChooseRoleScreen";
import { MissionListScreen } from "../screens/MissionListScreen";
import { MissionDetailScreen } from "../screens/MissionDetailScreen";
import { PublishMissionScreen } from "../screens/PublishMissionScreen";
import { ApplyScreen } from "../screens/ApplyScreen";
import { MyApplicationsScreen } from "../screens/MyApplicationsScreen";
import { ProfileScreen } from "../screens/ProfileScreen";

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();
const ClientTabs = createBottomTabNavigator<MainTabParamList>();
const FreelanceTabs = createBottomTabNavigator<MainTabParamList>();

function AuthFlow() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <AuthStack.Screen
        name="Welcome"
        component={WelcomeScreen}
        options={{ headerShown: false }}
      />
      <AuthStack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: "Se connecter" }}
      />
      <AuthStack.Screen
        name="SignUp"
        component={SignUpScreen}
        options={{ title: "Créer un compte" }}
      />
      <AuthStack.Screen
        name="ChooseRole"
        component={ChooseRoleScreen}
        options={{ title: "Choisir mon rôle" }}
      />
    </AuthStack.Navigator>
  );
}

function tabOptions(title: string, icon: any) {
  return {
    title,
    tabBarIcon: ({ color, size }: { color: string; size: number }) => (
      <Ionicons name={icon} size={size} color={color} />
    ),
  };
}

function ClientFlow() {
  return (
    <ClientTabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.divider,
          height: 72,
          paddingTop: 8,
          paddingBottom: 10,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.mutedText,
      }}
    >
      <ClientTabs.Screen
        name="MissionList"
        component={MissionListScreen}
        options={tabOptions("Mes missions", "briefcase-outline")}
      />
      <ClientTabs.Screen
        name="PublishMission"
        component={PublishMissionScreen}
        options={tabOptions("Publier", "add-circle-outline")}
      />
      <ClientTabs.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={tabOptions("Profil", "person-circle-outline")}
      />
    </ClientTabs.Navigator>
  );
}

function FreelanceFlow() {
  return (
    <FreelanceTabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.divider,
          height: 72,
          paddingTop: 8,
          paddingBottom: 10,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.mutedText,
      }}
    >
      <FreelanceTabs.Screen
        name="MissionList"
        component={MissionListScreen}
        options={tabOptions("Missions", "briefcase-outline")}
      />
      <FreelanceTabs.Screen
        name="MyApplications"
        component={MyApplicationsScreen}
        options={tabOptions("Mes candidatures", "document-text-outline")}
      />
      <FreelanceTabs.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={tabOptions("Profil", "person-circle-outline")}
      />
    </FreelanceTabs.Navigator>
  );
}

export function AppNavigator() {
  const { currentUser } = useAppContext();

  return (
    <NavigationContainer>
      {!currentUser ? (
        <AuthFlow />
      ) : (
        <RootStack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: theme.colors.surface },
            headerTintColor: theme.colors.text,
            headerShadowVisible: false,
            contentStyle: { backgroundColor: theme.colors.background },
          }}
        >
          <RootStack.Screen
            name={
              currentUser.role === "client" ? "ClientTabs" : "FreelanceTabs"
            }
            component={
              currentUser.role === "client" ? ClientFlow : FreelanceFlow
            }
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="MissionDetail"
            component={MissionDetailScreen}
            options={{ title: "Détail mission" }}
          />
          {currentUser.role === "client" ? (
            <RootStack.Screen
              name="PublishMission"
              component={PublishMissionScreen}
              options={{ title: "Publier une mission" }}
            />
          ) : null}
          {currentUser.role === "freelance" ? (
            <RootStack.Screen
              name="Apply"
              component={ApplyScreen}
              options={{ title: "Postuler" }}
            />
          ) : null}
        </RootStack.Navigator>
      )}
    </NavigationContainer>
  );
}
