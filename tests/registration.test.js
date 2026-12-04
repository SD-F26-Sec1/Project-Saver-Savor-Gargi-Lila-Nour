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

describe("POST /api/register", () => {
  //register end point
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

  test("error returns a 400, No Duplicate Emails or Usernames", async () => {
    bcrypt.hash.mockResolvedValue("hashed_pw");
    mockExecute.mockRejectedValue(new Error("Unique Email/Usernames Required"));

    const res = await request(app)
      .post("/api/register")
      .send({
        id: 1,
        username: "thing1",
        email: "hello@gmail.com",
        password: "okiedokie",
      });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: "Registration failed: Email may already exist.",
    });
    expect(mockExecute).toHaveBeenCalledTimes(1);
  });

  test("Password encrypted Properly", async () => {
    bcrypt.hash.mockResolvedValue("HASHEDPW");
    mockExecute.mockResolvedValue({ lastInsertRowid: 8 });

    const res = await request(app)
      .post("/api/register")
      .send({
        username: "hoooray",
        email: "hury@gmail.com",
        password: "okiedokie",
      });

    expect(res.status).toBe(201);
    expect(bcrypt.hash).toHaveBeenCalledWith("okiedokie", 10); //check that it was hashed

    //check DBhas hashed pw
    const { idRow } = mockExecute.mock.calls[0][0];
    expect(idRow).toEqual(["hoooray", "hury@gmail.com", "HASHEDPW"]);
    expect(idRow).not.toContain("okiedokie");
  });

  test("returns a 201, user successfully register", async () => {
    bcrypt.hash.mockResolvedValue("HASHEDPW");
    mockExecute.mockResolvedValue({ lastInsertRowid: 123 });

    const res = await request(app)
      .post("/api/register")
      .send({
        username: "hoooray",
        email: "hury@gmail.com",
        password: "okiedokie",
      });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      message: "User registered successfully!",
      user: { username: "hoooray", email: "hury@gmail.com" },
    });
  });
});
