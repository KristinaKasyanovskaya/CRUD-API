export const preset = 'ts-jest';
export const testEnvironment = 'node';
export const roots = ['<rootDir>/src'];
export const testMatch = ['**/__tests__/**/*.test.ts', '**/?(*.)+(spec|test).ts'];
export const collectCoverageFrom = [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/*.test.ts',
    '!src/**/*.spec.ts',
];
export const moduleFileExtensions = ['ts', 'js', 'json'];
export const testTimeout = 10000;

