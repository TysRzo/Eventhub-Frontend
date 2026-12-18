export default {
    collectCoverage: false,
    preset: 'ts-jest',
    testEnvironment: 'node',
    testRegex: '\\.test\\.ts$',
    testPathIgnorePatterns: ['/e2e/'],
    coverageDirectory: '../coverage',
    coverageProvider: 'v8',
    moduleFileExtensions: ['js', 'json', 'ts', 'tsx'],
    rootDir: 'src'
};