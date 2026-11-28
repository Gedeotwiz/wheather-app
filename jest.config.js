module.exports = {
  testEnvironment: 'jsdom',

  testMatch: ['**/tests/**/*.test.js', '**/?(*.)+(spec|test).js'],

  moduleNameMapper: {
    '\\.(css|scss|sass)$': '<rootDir>/tests/styleMock.js',
  },
};
