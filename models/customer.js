const mongoose = require("mongoose");
const { z } = require("zod");

const customerSchema = new mongoose.Schema({
  isGold: {
    type: Boolean,
    default: false,
  },
  name: {
    type: String,
    minLength: 3,
    maxLength: 9,
    uppercase: true,
    required: true,
  },
  phone: {
    type: String,
    minLength: 11,
    maxLength: 11,
    required: true,
  },
});

const Customer = mongoose.model("cutomer", customerSchema);

function validateCustomer(customer) {
  const Schema = z.object({
    isGold: z.boolean(),
    name: z.string().min(3, "Name is required").max(11),
    phone: z.string().min(11, "Phone is required"),
  });

  return Schema.safeParse(customer);
}

exports.Customer = Customer;
exports.validateCustomer = validateCustomer;
