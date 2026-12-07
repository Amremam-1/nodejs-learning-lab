const config = require("config");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { User } = require("../../../models/user");

describe("user.generateAuthToken", () => {
  it("should return a valid token", () => {
    const payload = {
      _id: new mongoose.Types.ObjectId().toHexString(),
      name: "Amr",
      isAdmin: false,
    };
    const user = new User(payload);

    const token = user.generateAuthToken();

    const decoded = jwt.verify(token, config.get("jwtPrivateKey"));

    expect(decoded).toMatchObject(payload);
  });
});
