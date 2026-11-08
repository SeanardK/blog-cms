import js from '@eslint/js';
import hooks from 'eslint-plugin-react-hooks';
import ts from 'typescript-eslint';

export default ts.config(
  { ignores: ['dist', 'storybook-static', 'src/routeTree.gen.ts'] },
  js.configs.recommended,
  {
    files: ['server/**'],
    languageOptions: {
      globals: {
        process: 'readonly',
        console: 'readonly',
        fetch: 'readonly',
        URL: 'readonly',
        Request: 'readonly',
        Response: 'readonly',
        Headers: 'readonly',
        setTimeout: 'readonly',
      },
    },
  },
  ...ts.configs.recommended,
  hooks.configs.flat.recommended,
);
