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
    // Migrations seguem o padrão do TypeORM: <timestamp>-<nome-em-kebab-case>.ts
    files: ['src/database/migrations/**/*.ts'],
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        { 'src/database/migrations/*.ts': '+([0-9])-+([a-z0-9])*(-+([a-z0-9]))' },
        { ignoreMiddleExtensions: true },
      ],
    },
  },
  prettier, // por último: desliga regras de estilo que conflitam com o Prettier
);
