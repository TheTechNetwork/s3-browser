/** @type {import("@babel/core").TransformOptions} */
module.exports = {
  presets: [
    "@babel/preset-env",
    // Babel cannot tell which mode webpack builds for, and the development
    // runtime does not work in a production build.
    ["@babel/preset-react", { development: false }],
  ],
};
