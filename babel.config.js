module.exports = function(api) {
  api.cache(false); // Temporarily disable cache to fix expo-router resolution
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: [
      'react-native-reanimated/plugin', // Must be last
    ],
  };
};

