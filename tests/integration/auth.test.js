const request = require("supertest");
const mongoose = require("mongoose");
const startServer = require("../../index");
const { User } = require("../../models/user");

// Integration tests for the authentication middleware.

let server;
let token;

describe("auth middleware", () => {
  // Start the server and generate a valid token before each test.
  beforeEach(async () => {
    server = await startServer();
    token = new User().generateAuthToken();
  });

  // Close the server after each test.
  afterEach(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) return reject(error);
        resolve();
      });
    });
  });

  // Close the database connection after all tests.
  afterAll(async () => {
    await mongoose.disconnect();
  });

  // Create a reusable function to send the request.
  // The endpoint itself is not important here.
  // We can use any endpoint that uses the auth middleware.
  // Our goal is to test the authentication behavior,
  // not the business logic of the endpoint.
  const exec = async () => {
    return request(server).post("/api/genres").set("x-auth-token", token);
  };

  // Override the default token with an empty value
  // to simulate an unauthenticated user.
  it("should return 401 if no token is provided", async () => {
    token = "";

    const res = await exec();

    expect(res.status).toBe(401);
  });

  //   to simulate an invalid token
  it("should return 400 if invalid token is provided", async () => {
    token = "a";

    const res = await exec();

    expect(res.status).toBe(400);
  });
});
