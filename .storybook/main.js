module.exports = {
  "stories": [
    "../src/**/*.stories.mdx",
    "../src/**/*.stories.@(js|jsx|ts|tsx)"
  ],
  "staticDirs": ["../public"],
  "typescript": { "reactDocgen": false },
  "addons": [
    "@storybook/addon-links",
    "@storybook/addon-essentials"
  ],
  babel: () => ({
    configFile: require.resolve('../babel.config'),
    babelrc: false,
  }),
  webpackFinal(config) {
    // Keep Storybook's Webpack 4 parsing aligned with the app's Razzle build.
    config.module.rules.unshift({
      test: /\.mjs$/,
      include: /node_modules\/@nivo\//,
      type: 'javascript/auto',
    });

    const babelRule = config.module.rules.find(({ use }) =>
      Array.isArray(use) && use.some(({ loader }) => loader?.includes('babel-loader'))
    );
    babelRule.exclude = /node_modules\/(?!@mui\/|@emotion\/|@react-spring\/)/;
    return config;
  },
};
