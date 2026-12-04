//Valid Registration --> verify user is saved to database and password is encrypted
//No duplicate users (users with the same email, but usernames are ok) 
//null or undefined fields will trigger validation error 
//only able to register using alphanumeric 

const test = require('node:test'); //function to define tests
const assert = require('node:assert'); //function for assertions

//All tests will be using the following mock variables 
describe('AuthService - Register', () => {
  let authService, mockUserRepo, mockHasher, mockTokenService;

  beforeEach(() => {
    mockUserRepo = { findByEmail: jest.fn() };
    mockHasher = { compare: jest.fn() };
    mockTokenService = { generate: jest.fn() };
    authService = new AuthService(mockUserRepo, mockHasher, mockTokenService);
  });

  test('Valid Registration', async()=>{

  });
  
  test('No Duplicate Users', async()=>{

  });

  test('Null or Undefined Fields trigger Invalidation Errors', async()=>{

  });

  test('Register only using alphanumeric characters', async()=>{

  });

}
);