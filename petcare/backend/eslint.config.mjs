import checkFile from 'eslint-plugin-check-file';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'coverage'] },
  tseslint.configs.recommended,
  {
    plugins: { 'check-file': checkFile },
    rules: {
      'func-style': ['error', 'expression'],
      'check-file/filename-naming-convention': [
        'error',
        { 'src/**/*.ts': 'KEBAB_CASE' },
        { ignoreMiddleExtensions: true },
      ],
    },
  },
  {
    // Migrations seguem o nome gerado pelo TypeORM (com timestamp), que varia de card para card
    files: ['src/database/migrations/**/*.ts'],
    rules: { 'check-file/filename-naming-convention': 'off' },
  },
  prettier, // por último: desliga regras de estilo que conflitam com o Prettier
);
