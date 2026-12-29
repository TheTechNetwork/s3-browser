import eslint from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import react from "@eslint-react/eslint-plugin";
import reactHooks from "eslint-plugin-react-hooks";
import jest from "eslint-plugin-jest";
import jestDom from "eslint-plugin-jest-dom";
import testingLibrary from "eslint-plugin-testing-library";

export default defineConfig(
  globalIgnores(["dist/"]),
  {
    files: ["**/*.{js,jsx}"],
    extends: [
      eslint.configs.recommended,
      react.configs.recommended,
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        APP_NAME: "readonly",
        APP_VERSION: "readonly",
      },
    },
  },
  {
    files: ["**/*.test.{js,jsx}"],
    extends: [
      jest.configs["flat/recommended"],
      jestDom.configs["flat/recommended"],
      testingLibrary.configs["flat/react"],
    ],
  }
);
