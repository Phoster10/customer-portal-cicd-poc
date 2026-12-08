module.exports = {
  // Quality gate: the build fails if coverage of application code drops below these values.
  collectCoverageFrom: ['src/**/*.js', '!src/server.js'],
  coverageThreshold: { global: { lines: 80, branches: 75 } },
  coverageReporters: ['text', 'lcov'],
  projects: [
    { displayName: 'unit', testEnvironment: 'node', testMatch: ['<rootDir>/tests/unit/**/*.test.js'] },
    { displayName: 'integration', testEnvironment: 'node', testMatch: ['<rootDir>/tests/integration/**/*.test.js'] },
    { displayName: 'acceptance', testEnvironment: 'node', testMatch: ['<rootDir>/tests/acceptance/**/*.test.js'] },
  ],
};
