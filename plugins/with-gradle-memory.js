const { withGradleProperties } = require('expo/config-plugins');

module.exports = function withGradleMemory(config) {
  return withGradleProperties(config, (nextConfig) => {
    const property = nextConfig.modResults.find((item) => item.type === 'property' && item.key === 'org.gradle.jvmargs');
    const value = '-Xmx4096m -XX:MaxMetaspaceSize=1024m -XX:+HeapDumpOnOutOfMemoryError';
    if (property) property.value = value;
    else nextConfig.modResults.push({ type: 'property', key: 'org.gradle.jvmargs', value });
    return nextConfig;
  });
};
