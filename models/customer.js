const mongoose = require('mongoose');
const Joi = require('joi');

const customerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        minlength: 5,
        maxlength: 50
    },
    isGold: {
        type: Boolean,
        default: false
    },
    phone: {
  type: String,
  required: true,
  set: v => v.replace(/\D/g, ''), // normalize
  validate: {
    validator: function (v) {
      return v.length >= 10 && v.length <= 15;
    },
    message: 'Phone number must contain 10-15 digits'
  }
}
});

const Customer = mongoose.model('Customer',customerSchema);


function validateCustomer(customer) {
  const schema = Joi.object({
    name: Joi.string().min(3).required().max(50),
    isGold: Joi.boolean(),
    phone: Joi.string()
      .required()
      .custom((value, helpers) => {
        const digits = value.replace(/\D/g, "");
        if (digits.length !== 10) return helpers.error("any.invalid");
        return digits;
      })
      .messages({
        "any.invalid": "Phone number must contain exactly 10 digits",
      }),
  });

  return schema.validate(customer);
}

exports.validateCustomer = validateCustomer;
exports.Customer = Customer;