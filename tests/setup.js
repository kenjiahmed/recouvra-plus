// Jest global test setup
// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_testing';
process.env.JWT_EXPIRE = '1d';
process.env.PORT = '5001';

// Increase timeout for async tests
jest.setTimeout(10000);
