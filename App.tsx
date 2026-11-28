import "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProvider, useAppContext } from "./src/context/AppContext";
import { AppNavigator } from "./src/navigation/AppNavigator";
import { theme } from "./src/theme";

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Bootstrap />
      </AppProvider>
    </SafeAreaProvider>
  );
}

function Bootstrap() {
  const { isLoading } = useAppContext();

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.colors.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ marginTop: 10, color: theme.colors.mutedText }}>
          Chargement des données locales...
        </Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <AppNavigator />
    </>
  );
}
