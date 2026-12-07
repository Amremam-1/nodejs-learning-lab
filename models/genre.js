const mongoose = require("mongoose");
const { z } = require("zod");

const genreSchema = new mongoose.Schema({
  name: {
    type: String,
    minLength: 5,
    maxLength: 50,
    required: true,
  },
});

const Genre = mongoose.model("genre", genreSchema);

function validateGenre(genre) {
  const Schema = z.object({
    name: z.string().min(4).max(50),
  });

  return Schema.safeParse(genre);
}

exports.genreSchema = genreSchema;
exports.Genre = Genre;
exports.validateGenre = validateGenre;
