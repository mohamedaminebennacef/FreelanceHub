import mockAsyncStorage from "@react-native-async-storage/async-storage/jest/async-storage-mock";

jest.mock("@react-native-async-storage/async-storage", () => mockAsyncStorage);
jest.mock("expo-crypto", () => ({
  CryptoDigestAlgorithm: { SHA256: "SHA-256" },
  digestStringAsync: async (_algorithm: string, input: string) => {
    if (input === "bricola-demo-salt" + "demo1234") {
      return "83bd33bbd79d7b9a901a58941e7f98ff3be411aa0de3e5f141639f98dffe6491";
    }
    if (input === "bricola-demo-salt" + "mauvais") {
      return "hash-mauvais";
    }
    return `hash-${input}`;
  },
}));
