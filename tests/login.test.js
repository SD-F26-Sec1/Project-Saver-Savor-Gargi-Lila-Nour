//assert JWT (json webtoken) is returned for valid credentials, and null for invalid users
//incorrect password --> assert login is rejected
//alphanumeric characters are only valid 

const test = require('node:test'); //function to define tests
const assert = require('node:assert'); //function for assertions

//All tests will be using the following mock variables 
describe('AuthService - Login', () => {
  let authService, mockUserRepo, mockHasher, mockTokenService;

  beforeEach(() => {
    mockUserRepo = { findByEmail: jest.fn() };
    mockHasher = { compare: jest.fn() };
    mockTokenService = { generate: jest.fn() };
    authService = new AuthService(mockUserRepo, mockHasher, mockTokenService);
  });

}
);