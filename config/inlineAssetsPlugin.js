const HtmlWebpackPlugin = require("html-webpack-plugin");

/**
 * Inlines the main script and the favicon into the HTML page, so that the page
 * is a single self-contained file.
 */
module.exports = class InlineAssetsPlugin {
  apply(compiler) {
    compiler.hooks.compilation.tap("InlineAssetsPlugin", (compilation) => {
      const { publicPath } = compilation.outputOptions;
      const source = (url) =>
        compilation.getAsset(url.slice(publicPath.length))?.source.source();

      const inline = (tag) => {
        if (tag.tagName === "script" && tag.attributes.src) {
          const code = source(tag.attributes.src);
          if (code === undefined) return tag;
          const attributes = { ...tag.attributes };
          delete attributes.src;
          delete attributes.defer;
          // Terser already escapes "</script" and "<!--" in the code.
          return { ...tag, attributes, innerHTML: code.toString() };
        }
        if (tag.tagName === "link" && tag.attributes.rel === "icon") {
          const icon = source(tag.attributes.href);
          if (icon === undefined) return tag;
          const data = Buffer.from(icon).toString("base64");
          return {
            ...tag,
            attributes: {
              ...tag.attributes,
              href: `data:image/svg+xml;base64,${data}`,
            },
          };
        }
        return tag;
      };

      HtmlWebpackPlugin.getHooks(compilation).alterAssetTagGroups.tap(
        "InlineAssetsPlugin",
        (assets) => ({
          ...assets,
          headTags: assets.headTags.map(inline),
          bodyTags: assets.bodyTags.map(inline),
        })
      );
    });
  }
};
