const { User } = require("../../../models/user");
const auth = require("../../../middleWare/auth");
const mongoose = require("mongoose");

describe("auth middleware", () => {
  it("should populate req.user with the payload of a valid JWT", () => {
    // Arrange: Create test data for the JWT payload.
    const user = {
      _id: new mongoose.Types.ObjectId().toHexString(),
      name: "Amr",
      isAdmin: true,
    };

    // Generate a valid JWT using the User model.
    const token = new User(user).generateAuthToken();

    // Mock the request header to return a valid token.
    const req = {
      header: jest.fn().mockReturnValue(token),
    };

    const res = {};

    // Mock the next function to verify that it is called.
    const next = jest.fn();

    // Act: Execute the middleware directly.
    auth(req, res, next);

    // Assert: Verify that req.user contains the JWT payload.
    expect(req.user).toMatchObject(user);
  });
});
