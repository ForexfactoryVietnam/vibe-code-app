// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'store/*', 'server/*'] },
  {
    // React Three Fiber: thuộc tính three.js trong JSX và cập nhật đối tượng 3D mỗi khung hình là cách dùng chuẩn.
    files: ['src/three/**'],
    rules: { 'react/no-unknown-property': 'off', 'react-hooks/immutability': 'off' },
  },
  {
    // Tải dữ liệu trong useEffect (đặt trạng thái "đang tải") là cách dùng có chủ đích.
    rules: { 'react-hooks/set-state-in-effect': 'warn' },
  },
]);
