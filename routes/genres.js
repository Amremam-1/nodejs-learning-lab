const express = require("express");
const router = express.Router();
const { Genre, validateGenre } = require("../models/genre");
const auth = require("../middleWare/auth");
const admin = require("../middleWare/admin");
const asyncMiddleWare = require("../middleWare/async");
const ValidateId = require("../middleWare/validateObjectId");

// get all genres
router.get(
  "/",
  asyncMiddleWare(async (req, res) => {
    const genres = await Genre.find().sort({ name: 1 });
    res.send(genres);
  }),
);

// get with id
router.get(
  "/:id",
  ValidateId,
  asyncMiddleWare(async (req, res) => {
    const genre = await Genre.findById(req.params.id);

    if (!genre)
      return res.status(404).send("The Genre with given Id was not found");

    res.send(genre);
  }),
);

// post new Genre
router.post(
  "/",
  auth,
  asyncMiddleWare(async (req, res) => {
    const { error } = validateGenre(req.body);
    if (error) return res.status(400).send(error.issues[0].message);

    let genre = new Genre({ name: req.body.name });
    genre = await genre.save();

    res.send(genre);
  }),
);

// updated
router.put(
  "/:id",
  auth,
  asyncMiddleWare(async (req, res) => {
    const { error } = validateGenre(req.body);
    if (error) return res.status(400).send(error.issues[0].message);

    const genre = await Genre.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
      },
      {
        new: true,
      },
    );

    if (!genre)
      return res.status(404).send("The Genre with given Id was not found");

    res.send(genre);
  }),
);

// deleted
router.delete(
  "/:id",
  [auth, admin],
  asyncMiddleWare(async (req, res) => {
    const genre = await Genre.findByIdAndDelete(req.params.id);

    if (!genre)
      return res.status(404).send("The Genre with given Id was not found");

    res.send(genre);
  }),
);

module.exports = router;
