/** @type {import("jest").Config} */
module.exports = {
  rootDir: "src",
  testEnvironment: "<rootDir>/tests/environment.js",
  // The AWS SDK only loads as a whole when its Node.js build is used.
  testEnvironmentOptions: { customExportConditions: ["node"] },
  setupFiles: ["<rootDir>/tests/setup.js"],
  transform: {
    "^.+\\.(js|jsx)$": ["babel-jest", { rootMode: "upward" }],
  },
};
