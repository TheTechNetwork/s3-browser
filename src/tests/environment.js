const {
  default: JSDOMEnvironment,
} = require("@jest/environment-jsdom-abstract");
const jsdom = require("jsdom");

// jest-environment-jsdom brings its own, older jsdom.
module.exports = class extends JSDOMEnvironment {
  constructor(config, context) {
    super(config, context, jsdom);
  }
};
