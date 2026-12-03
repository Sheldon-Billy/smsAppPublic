const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Watch the workspace packages
config.watchFolders = [workspaceRoot];

// Resolve packages from the monorepo root node_modules
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

// Add TypeScript resolution for the core package
config.resolver.extraNodeModules = {
  '@sms-app/core': path.resolve(workspaceRoot, 'packages/core/src/index.ts'),
};

module.exports = withNativeWind(config, {
  input: './global.css',
  outputDir: './.expo',
});
