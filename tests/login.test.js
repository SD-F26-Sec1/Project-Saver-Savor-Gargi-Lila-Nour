//assert JWT (json webtoken) is returned for valid credentials, and null for invalid users
//incorrect password --> assert login is rejected

const test = require("node:test"); //function to define tests
const assert = require("node:assert"); //function for assertions
const request = require("supertest"); //supertest packaged loaded
const bcrypt = require("bcrypt"); //functions of bcrypt imported

const mockExecute = jest.fn(); //mimic db execute function

jest.mock("@libsql.client", () => ({
  //libsql is a packing for talking to database
  createClient: () => ({ execute: mockExecute }),
}));
jest.mock("bcrypt");

const app = require("./server");

//All tests will be using the following mock variables 
describe('POST /api/login', () => { //login endpoint 
  beforeEach(()=>{
    jest.clearAllMocks();
  })
  test('Error returns 400, if email or password or both are missing/null', async()=>{

  });

  test('If user does not exist, error return 401', async()=>{

  });

  test('User successfully logged in, password matches hashed one', async()=>{

  });

  test('Email is correct, but Password is incorrect', async()=>{

  });


}
);
