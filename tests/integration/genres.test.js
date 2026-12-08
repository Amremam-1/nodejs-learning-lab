const request = require("supertest");
const mongoose = require("mongoose");
const startServer = require("../../index");
const { Genre } = require("../../models/genre");
const { User } = require("../../models/user");

let server;

describe("/api/genres", () => {
  // Start the server before each test.
  beforeEach(async () => {
    server = await startServer();
  });

  // Clean up the database and close the server after each test.
  afterEach(async () => {
    // Every time this test is executed, we add two genres to the database.
    // If we don't remove them, the data will accumulate after each test.
    // Best practice: clean up the test database after each test.
    // This ensures that every test runs with a clean database.
    await Genre.deleteMany({});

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

  //   Get All Genre
  describe("GET /", () => {
    it("should return all genres", async () => {
      await Genre.collection.insertMany([
        { name: "genre1" },
        { name: "genre2" },
      ]);

      const res = await request(server).get("/api/genres");

      expect(res.status).toBe(200); // genral
      expect(res.body.length).toBe(2); // genral
      expect(res.body.some((g) => g.name === "genre1")).toBeTruthy(); // to more specfic
      expect(res.body.some((g) => g.name === "genre2")).toBeTruthy(); // to more specfic
    });
  });

  // Get Genre By Id
  describe("GET /:id", () => {
    it("should return the specfic Genre with Id", async () => {
      // Arrange: Create test data.
      const genre = await Genre.create({
        name: "Action",
      });

      // Act: Send a request using the genre ID.
      const res = await request(server).get(`/api/genres/${genre._id}`);

      // Assert: Verify the response.
      expect(res.status).toBe(200);
      //   expect(res.body).toHaveProperty("name", genre.name);
      expect(res.body).toMatchObject({
        _id: genre._id.toString(),
        name: genre.name,
      });
    });

    it("should return 404 if invalid id is passed", async () => {
      // Act: Send a request using the genre ID.
      const res = await request(server).get(`/api/genres/1`);

      // Assert: Verify the response.
      expect(res.status).toBe(404);
    });

    it("should return 404 if no genre with the given Id", async () => {
      const id = new mongoose.Types.ObjectId();
      const res = await request(server).get(`/api/genres/${id}`);

      // Assert: Verify the response.
      expect(res.status).toBe(404);
    });
  });

  // describe("POST /", () => {
  //   // Test if an unauthenticated user tries to create a genre.
  //   // The API should reject the request with 401 Unauthorized.
  //   it("should return 401 if user is not logged in", async () => {
  //     const res = await request(server).post("/api/genres").send({
  //       name: "drama",
  //     });

  //     expect(res.status).toBe(401);
  //   });

  //   // Generate a valid token to pass the authentication middleware.
  //   // Send a genre name that is shorter than the minimum allowed length.
  //   // The API should return 400 Bad Request.
  //   it("should return 400 if genre is less than 5 characters", async () => {
  //     const token = new User().generateAuthToken();

  //     const res = await request(server)
  //       .post("/api/genres")
  //       .set("x-auth-token", token)
  //       .send({
  //         name: "123",
  //       });

  //     expect(res.status).toBe(400);
  //   });

  //   // Create a genre name with 51 characters.
  //   // Test if the API rejects names that exceed the maximum allowed length.
  //   it("should return 400 if genre is more than 50 characters", async () => {
  //     const token = new User().generateAuthToken();

  //     const name = new Array(52).join("a");

  //     const res = await request(server)
  //       .post("/api/genres")
  //       .set("x-auth-token", token)
  //       .send({
  //         name,
  //       });

  //     expect(res.status).toBe(400);
  //   });

  //   // Send a valid genre with a valid authentication token.
  //   // Query the database to make sure the genre was actually saved.
  //   // We are testing the database, not just the HTTP response.
  //   it("should save genre if it is valid", async () => {
  //     const token = new User().generateAuthToken();

  //     await request(server)
  //       .post("/api/genres")
  //       .set("x-auth-token", token)
  //       .send({
  //         name: "genre1",
  //       });

  //     const genre = await Genre.findOne({ name: "genre1" });

  //     expect(genre).not.toBeNull();
  //   });

  //   // Send a valid genre and check the response body.
  //   // Make sure the API returns the newly created genre with its ID and name.
  //   it("should return genre if it is valid", async () => {
  //     const token = new User().generateAuthToken();

  //     const res = await request(server)
  //       .post("/api/genres")
  //       .set("x-auth-token", token)
  //       .send({
  //         name: "genre1",
  //       });

  //     expect(res.status).toBe(200);
  //     expect(res.body).toHaveProperty("_id");
  //     expect(res.body).toHaveProperty("name", "genre1");
  //   });
  // });

  // this test here the same test above but i try make test more matienabel
  // if you look the code above you will see ducbliction of code now i will try to refactor code and write clean test

  // The tests below are the same as the previous tests,
  // but I refactored them to make the code more maintainable.

  // If you look at the previous implementation,
  // you will notice a lot of duplicated code.

  // To avoid duplication, we use a helper function
  // and beforeEach to initialize the default test data.

  // This allows each test to focus only on the scenario
  // we want to test.

  describe("POST /", () => {
    let token;
    let name;

    // Create a reusable function to send the POST request.
    // Instead of repeating the same request in every test,
    // we can simply call exec().
    const exec = async () => {
      return await request(server)
        .post("/api/genres")
        .set("x-auth-token", token)
        .send({ name });
    };

    // Initialize valid test data before each test.
    // This ensures that every test starts with valid default values.
    // We can override these values depending on the test scenario.
    beforeEach(() => {
      token = new User().generateAuthToken();
      name = "genre1";
    });

    // Override the default token to simulate an unauthenticated user.
    it("should return 401 if user is not logged in", async () => {
      token = "";

      const res = await exec();

      expect(res.status).toBe(401);
    });

    // Override the default name with an invalid short name.
    it("should return 400 if genre is less than 5 characters", async () => {
      name = "1234";

      const res = await exec();

      expect(res.status).toBe(400);
    });

    // Override the default name with a name containing 51 characters.
    it("should return 400 if genre is more than 50 characters", async () => {
      name = "a".repeat(51);

      const res = await exec();

      expect(res.status).toBe(400);
    });

    // Use the default valid values.
    // Verify that the genre was actually saved in the database.
    it("should save genre if it is valid", async () => {
      await exec();

      const genre = await Genre.findOne({ name });

      expect(genre).not.toBeNull();
    });

    // Use the default valid values.
    // Verify that the API returns the newly created genre.
    it("should return genre if it is valid", async () => {
      const res = await exec();

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("_id");
      expect(res.body).toHaveProperty("name", name);
    });
  });
});
