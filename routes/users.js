// Register for User
const auth = require("../middleWare/auth");
const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();
const { User, validateUser } = require("../models/user");
const asyncMiddleWare = require("../middleWare/async");

// we want getting the current User
// imagine now you have alot of users
// first you think should make endpoint for this /:id
// here mean should client send id for server but this not sucrity because admin he can write any id and get data
// the bast approach is when user auth you get from token id

router.get(
  "/me",
  auth,
  asyncMiddleWare(async (req, res) => {
    const user = await User.findById(req.user._id).select("-password");

    res.send(user);
  }),
);

// register fro a new User

router.post(
  "/",
  asyncMiddleWare(async (req, res) => {
    const result = validateUser(req.body);

    if (!result.success) {
      return res.status(400).send(result.error.issues[0].message);
    }

    const { name, email, password } = result.data;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).send("User has account already");
    }

    const user = new User({ name, email, password });

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // Save the user
    await user.save();

    // Generate JWT
    // const token = jwt.sign({ _id: user._id }, config.get("jwtPrivateKey"));
    const token = user.generateAuthToken();

    // Send token in response header
    res.header("x-auth-token", token);

    return res.status(201).send({
      _id: user._id,
      name: user.name,
      email: user.email,
    });
  }),
);

module.exports = router;
