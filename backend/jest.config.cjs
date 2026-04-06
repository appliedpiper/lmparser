/** @type {import('jest').Config} */

// Jest configuration to use ts-jest to allow TypeScript Files
module.exports = {
  preset: 'ts-jest',

  testEnvironment: 'node',  // Use Node environment for testing

  roots: ['<rootDir>/src', '<rootDir>/src/__tests__'],  // Specify Location of source and test files
  
  // Map TS path aliases to actual folders
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },

  // Setup Files to run before tests
  setupFilesAfterEnv: ['<rootDir>/src/__tests__/setup/jest.setup.ts'],

  // Include all test files
  testMatch: [
    "<rootDir>/src/**/__tests__/**/*.{spec,test}.ts",
    "<rootDir>/__tests__/**/*.{spec,test}.ts"
  ],
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: '<rootDir>/tsconfig.jest.json',  // Use a separate tsconfig for Jest
        diagnostics: false,
      },
    ],
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  
  // Collect Code Coverage
  collectCoverage: true,
  // collectCoverageFrom: [
  //   'src/**/*.{ts, tsx}',     // All TS files in src
  //   '!src/**/*.d.ts',         // Ignore Declaration Files
  //   '!src/__tests__/**',      // Ignore Test Files
  // ],
};