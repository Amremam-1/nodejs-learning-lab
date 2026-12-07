const { Customer, validateCustomer } = require("../models/customer");

const express = require("express");
const router = express.Router();
const asyncMiddleWare = require("../middleWare/async");

// get all genres
router.get(
  "/",
  asyncMiddleWare(async (req, res) => {
    const Customers = await Customer.find().sort({ name: 1 });

    res.send(Customers);
  }),
);

// post new Genre
router.post(
  "/",
  asyncMiddleWare(async (req, res) => {
    const { error } = validateCustomer(req.body);
    if (error) return res.status(400).send(error.issues[0].message);

    let customer = new Customer({
      name: req.body.name,
      phone: req.body.phone,
      isGold: req.body.isGold,
    });
    customer = await customer.save();

    res.send(customer);
  }),
);

module.exports = router;
