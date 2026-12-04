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

/* const result = await db.execute({
      sql: `SELECT id, username, email, password_hash FROM users WHERE LOWER(email) = ?`,
      args: [email],
    });
    const user = result.rows[0];
*/

describe('POST /api/login', () => { //login endpoint 
  beforeEach(()=>{
    jest.clearAllMocks();
  })
  test('Error returns 400, if email is missing/null', async()=>{

  });
  test('Error returns 400, if password is missing/null', async()=>{

  });

  test("User does not exist, error returns 401", async () => {
    mockExecute.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .post("/api/login")
      .send({email: 'userdne@gmail.com', password: 'helloworld'});

    expect(res.status).toBe(401);
    expect(res.body).toEqual({error:"User not found. Please register first."})
    expect(bcrypt.compare).not.toHaveBeenCalled();
  });


  test('User successfully logged in, password matches hashed one', async()=>{

  });

  test('Email is correct, but Password is incorrect', async()=>{

  });


}
);
