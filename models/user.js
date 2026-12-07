const mongoose = require("mongoose");
const { z } = require("zod");

const config = require("config");
const jwt = require("jsonwebtoken");

const userSchema = mongoose.Schema({
  name: {
    type: String,
    trim: true,
    required: true,
    minLength: 5,
    maxLength: 50,
  },

  email: {
    type: String,
    required: true,
    minLength: 5,
    maxLength: 255,
    unique: true,
  },

  password: {
    type: String,
    minLength: 6,
    maxLength: 1024,
    required: true,
  },
  isAdmin: Boolean,
});

userSchema.methods.generateAuthToken = function () {
  const token = jwt.sign(
    { _id: this._id, name: this.name, isAdmin: this.isAdmin },
    config.get("jwtPrivateKey"),
  );
  return token;
};

const User = new mongoose.model("user", userSchema);

function validateUser(user) {
  const schema = z.object({
    name: z.string().min(5).max(50),
    email: z.string().max(255).email(),
    password: z
      .string()
      .min(5, "password at least 5 cheracters")
      .max(255)
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        "Password must contain at least one lowercase letter, one uppercase letter, and one number",
      ),
    isAdmin: z.boolean(),
  });

  return schema.safeParse(user);
}

exports.User = User;
exports.validateUser = validateUser;
