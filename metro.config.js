const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add support for Firebase
config.resolver.assetExts.push('cjs');

// Handle Firebase module resolution
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

module.exports = config;
