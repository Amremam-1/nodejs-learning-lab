const express = require("express");
const genresRouter = require("../routes/genres");
const customerRouter = require("../routes/customers");
const movieRouter = require("../routes/movies");
const rentalRouter = require("../routes/rentals");
const registerRouter = require("../routes/users");
const authRouter = require("../routes/auth");
const returnRouter = require("../routes/returns");

const error = require("../middleWare/error");

module.exports = function (app) {
  // this line is very importent you can not send data as express can not deal with stringify you should transfare data to json object frist
  app.use(express.json());

  app.use("/api/genres", genresRouter);
  app.use("/api/customers", customerRouter);
  app.use("/api/movies", movieRouter);
  app.use("/api/rentals", rentalRouter);
  app.use("/api/users", registerRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/returns", returnRouter);

  // we add here error middle ware function to handle error in all routes (Any Error in Request Processing Pipline )
  // we should create middle ware first and import here
  app.use(error);
};
