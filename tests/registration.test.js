//Valid Registration --> verify user is saved to database and password is encrypted
//No duplicate users (users with the same email)
//null or undefined fields will trigger validation error
//only able to register using alphanumeric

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
describe("POST /api/register", () => { //register end point 
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("returns 400 when pw is missing", async () => {
    const res = await request(app)
      .post("/api/register")
      .send({ email: "noreal@email.com" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Email and password are required." });
    expect(mockExecute).not.toHaveBeenCalled();
  });
  
  test("returns 400 when email is missing", async () => {
    const res = await request(app)
      .post("/api/register")
      .send({ password: "helloworld123" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Email and password are required." });
    expect(mockExecute).not.toHaveBeenCalled();
  });

  test("error returns a 400, No Duplicate Users", async () => {
    mockExecute.mockResolvedValue({ rows: [] });

    const res = await request(app)
  });

  test("Password encrypted Properly", async () => {});

  test("returns a 201, user successfully register", async () => {});
});
