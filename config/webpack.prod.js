const TerserPlugin = require("terser-webpack-plugin");
const common = require("./webpack.common.js");
const InlineAssetsPlugin = require("./inlineAssetsPlugin.js");

module.exports = {
  ...common,
  mode: "production",
  plugins: [...common.plugins, new InlineAssetsPlugin()],
  optimization: {
    minimize: true,
    minimizer: [
      new TerserPlugin({
        terserOptions: {
          compress: { drop_console: true },
        },
      }),
    ],
  },
  devtool: "source-map",
};
