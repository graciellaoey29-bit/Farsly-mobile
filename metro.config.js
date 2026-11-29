const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.assetExts.push('JPG', 'PNG', 'JPEG', 'GIF', 'WEBP');

module.exports = config;
