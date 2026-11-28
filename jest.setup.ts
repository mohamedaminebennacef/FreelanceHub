import mockAsyncStorage from "@react-native-async-storage/async-storage/jest/async-storage-mock";

jest.mock("@react-native-async-storage/async-storage", () => mockAsyncStorage);
jest.mock("expo-crypto", () => ({
  CryptoDigestAlgorithm: { SHA256: "SHA-256" },
  digestStringAsync: async (_algorithm: string, input: string) => {
    if (input === "freelancehub-demo-salt" + "demo1234") {
      return "7e0990c87cda4ecd97db8376b92549b839dc898242eaf396c81b3f3f29723e69";
    }
    if (input === "freelancehub-demo-salt" + "mauvais") {
      return "hash-mauvais";
    }
    return `hash-${input}`;
  },
}));
