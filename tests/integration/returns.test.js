// API Contract:
// POST /api/returns
// Request body: { customerId, movieId }

// Negative Scenarios (Failure Cases)

// Return 401 if the user is not logged in.
// Return 400 if customerId is not provided.
// Return 400 if movieId is not provided.
// Return 404 if no rental is found for this customerId and movieId.
// Return 400 if the rental has already been processed.

// Positive Scenarios (Happy Path)

// Return 200 if the return request is successful.
// Set the return date to the current date and time.
// Calculate the rental fee.
// Increase the movie stock by one.
// Return the updated rental to the client.

const { Rental } = require("../../models/rental");
const { Movie } = require("../../models/movie");
const request = require("supertest");
const startServer = require("../../index");
const { User } = require("../../models/user");
const mongoose = require("mongoose");

const moment = require("moment");

describe("POST /api/returns", () => {
  let server;
  let rental;
  let customerId;
  let movieId;
  let token;

  let movie;

  // we can simply call exec().
  const exec = () => {
    return request(server)
      .post("/api/returns")
      .set("x-auth-token", token)
      .send({ customerId, movieId });
  };

  beforeEach(async () => {
    // Start the server and connect to the database.
    server = await startServer();

    // Generate new IDs before each test.
    customerId = new mongoose.Types.ObjectId();
    movieId = new mongoose.Types.ObjectId();

    // Generate Token
    token = new User().generateAuthToken();

    // Create a valid rental before each test.
    // Each test should start with fresh test data.
    rental = new Rental({
      customer: {
        _id: customerId,
        name: "12345",
        phone: "01159084460",
      },
      movie: {
        _id: movieId,
        title: "12345",
        dailyRentalRate: 3,
      },
    });

    // Wait until the rental is saved in the database.
    await rental.save();

    // create a valid movie before each test
    movie = new Movie({
      _id: movieId,
      title: "12345",
      genre: {
        name: "12345",
      },
      numberInStock: 10,
      dailyRentalRate: 3,
    });

    // Wait until the Movie is saved in the database.

    await movie.save();
  });

  afterEach(async () => {
    // Remove test data to keep each test independent.
    await Rental.deleteMany({});

    // Remove test data to keep each test independent.
    await Movie.deleteMany({});

    // Close the server after each test.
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

  // Verify that our test data was successfully created.
  it("should return 401 if client not login", async () => {
    token = "";
    const res = await exec();

    expect(res.status).toBe(401);
  });

  it("should return 400 if customerId not provided", async () => {
    customerId = "";

    const res = await exec();

    expect(res.status).toBe(400);
  });

  it("should return 400 if movieId not provided", async () => {
    movieId = "";

    const res = await exec();

    expect(res.status).toBe(400);
  });

  it("should return 404 if no rental is found", async () => {
    await Rental.deleteMany({});

    // Act
    const res = await exec();

    // Assert
    expect(res.status).toBe(404);
  });

  it("should return 400 if the movie has already been returned", async () => {
    rental.dateReturned = new Date();
    await rental.save();

    const res = await exec();

    expect(res.status).toBe(400);
  });

  it("should return 200 if we have a valid request", async () => {
    const res = await exec();

    expect(res.status).toBe(200);
  });

  it("should return right date", async () => {
    await exec();

    const rentalInDb = await Rental.findById(rental._id);

    // expect(rentalInDb.dateReturned).toBeDefined(); // genral

    const diff = new Date() - rentalInDb.dateReturned;

    expect(diff).toBeLessThan(10 * 1000);
  });

  it("Calculate the rental fee", async () => {
    rental.dateOut = moment().subtract(7, "days").toDate();
    await rental.save();

    await exec();

    const rentalInDb = await Rental.findById(rental._id);

    expect(rentalInDb.rentalFee).toBe(21);
  });

  it("should increase the movie stock if input valid", async () => {
    await exec();

    const movieInDb = await Movie.findById(movieId);

    expect(movieInDb.numberInStock).toBe(movie.numberInStock + 1);
  });

  it("should return the rental if input valid", async () => {
    const res = await exec();

    const rentalInDb = await Rental.findById(rental._id);

    // expect(res.body).toMatchObject(rentalInDb);
    expect(res.body).toHaveProperty("dateOut");
    expect(res.body).toHaveProperty("dateReturned");
    expect(res.body).toHaveProperty("rentalFee");
    expect(res.body).toHaveProperty("customer");
    expect(res.body).toHaveProperty("movie");

    expect(Object.keys(res.body)).toEqual(
      expect.arrayContaining([
        "dateOut",
        "dateReturned",
        "rentalFee",
        "customer",
        "movie",
      ]),
    );
  });
});
