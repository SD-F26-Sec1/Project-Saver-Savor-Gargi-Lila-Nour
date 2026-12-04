//assert JWT (json webtoken) is returned for valid credentials, and null for invalid users
//incorrect password --> assert login is rejected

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
  test('Assert a "JWT" is returned for valid credentials', async()=>{

  });
  test('Assert incorrect password is invalid', async()=>{

  });

}
);