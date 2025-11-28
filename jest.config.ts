export default {
  testEnvironment: 'jest-environment-jsdom',
  
  roots: ['<rootDir>/src'],

  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],

  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: {
        jsx: 'react-jsx',
        esModuleInterop: true, // Importante para compatibilidade
      }
    }],
  },

  moduleNameMapper: {
    // Ignora arquivos estáticos
    '\\.(css|less|sass|scss)$': 'identity-obj-proxy',
    '\\.(gif|ttf|eot|svg|png)$': '<rootDir>/src/mocks/fileMock.js',
    '^@/(.*)$': '<rootDir>/src/$1',
      '^types/(.*)$': '<rootDir>/src/types/$1',


    // === A CORREÇÃO MÁGICA ESTÁ AQUI EMBAIXO ===
    // Força o Jest a usar EXATAMENTE a mesma cópia do React para tudo
    '^react$': '<rootDir>/node_modules/react',
    '^react-dom$': '<rootDir>/node_modules/react-dom',
  },
};