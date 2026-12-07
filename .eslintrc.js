module.exports = {
  root: true,
  extends: ['expo', 'prettier'],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
  },
  env: {
    es2022: true,
  },
  globals: {
    setTimeout: 'readonly',
    clearTimeout: 'readonly',
    fetch: 'readonly',
    AbortController: 'readonly',
  },
  rules: {
    'react/prop-types': 'warn',
    'react-hooks/exhaustive-deps': 'warn',
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    'react/react-in-jsx-scope': 'off',
  },
  ignorePatterns: ['node_modules/', 'dist/', 'dist-check/', '.expo/', 'web-build/'],
};
