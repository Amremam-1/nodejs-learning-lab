// Login for User

const express = require("express");
const bcrypt = require("bcrypt");
const { z } = require("zod");
const router = express.Router();
const { User } = require("../models/user");
const asyncMiddleWare = require("../middleWare/async");

router.post(
  "/",
  asyncMiddleWare(async (req, res) => {
    const result = validate(req.body);
    if (!result.success) {
      return res.status(400).send(result.error.issues[0].message);
    }
    const { email, password } = result.data;

    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(400).send("Email or password is not valid");
    }

    // here compera password where user write and password in db
    const validPassword = await bcrypt.compare(password, existingUser.password);
    if (!validPassword) {
      return res.status(400).send("Email or password is not valid");
    }

    // we return Json web Application for user
    // const token = jwt.sign(
    //   { _id: existingUser._id },
    //   config.get("jwtPrivateKey"),
    // );
    const token = existingUser.generateAuthToken();
    res.send(token);
  }),
);

function validate(user) {
  const schema = z.object({
    email: z.string().max(255).email(),
    password: z.string().min(5, "password at least 5 cheracters").max(255),
  });

  return schema.safeParse(user);
}

module.exports = router;
