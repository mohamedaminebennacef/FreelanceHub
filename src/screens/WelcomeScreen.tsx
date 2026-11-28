import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "../components/PrimaryButton";
import { SecondaryButton } from "../components/SecondaryButton";
import { commonStyles, theme } from "../theme";

export function WelcomeScreen({ navigation }: any) {
  const logoScale = useRef(new Animated.Value(0.85)).current;
  const logoTranslate = useRef(new Animated.Value(18)).current;
  const logoRotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animation d’entrée suivie d’une légère pulsation pour attirer l’attention.
    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 650,
          easing: Easing.out(Easing.back(1.8)),
          useNativeDriver: true,
        }),
        Animated.timing(logoTranslate, {
          toValue: 0,
          duration: 650,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(logoRotate, {
          toValue: 1,
          duration: 650,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.loop(
        Animated.sequence([
          Animated.timing(logoScale, {
            toValue: 1.06,
            duration: 900,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(logoScale, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ),
    ]).start();

    return () => {
      logoScale.stopAnimation();
      logoTranslate.stopAnimation();
      logoRotate.stopAnimation();
    };
  }, [logoRotate, logoScale, logoTranslate]);

  return (
    <View style={styles.screen}>
      <View style={styles.hero}>
        <Animated.View
          style={[
            styles.logoMark,
            {
              transform: [
                { scale: logoScale },
                { translateY: logoTranslate },
                {
                  rotate: logoRotate.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["-12deg", "-3deg"],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.logoMarkText}>F</Text>
        </Animated.View>
        <Text style={styles.logo}>FreelanceHub</Text>
        <Text style={styles.tagline}>Le bon talent. La bonne mission.</Text>
      </View>
      <View style={styles.actions}>
        <PrimaryButton
          title="Créer un compte"
          onPress={() => navigation.navigate("SignUp")}
        />
        <SecondaryButton
          title="Se connecter"
          onPress={() => navigation.navigate("Login")}
        />
        <Text style={styles.roles}>
          Freelances : cherchez et postulez • Clients : publiez et acceptez
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: 24,
    justifyContent: "space-between",
  },
  hero: { flex: 1, justifyContent: "center", alignItems: "center" },
  logoMark: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  logoMarkText: {
    color: theme.colors.primaryText,
    fontSize: 38,
    fontWeight: "900",
  },
  logo: {
    color: theme.colors.text,
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: -1,
  },
  tagline: { color: theme.colors.mutedText, fontSize: 16, marginTop: 8 },
  actions: { gap: 12 },
  roles: {
    color: theme.colors.mutedText,
    textAlign: "center",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
});
