const bcrypt = require("bcrypt");
const _ = require("lodash");
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const Joi = require("joi");
const passwordComplexity = require("joi-password-complexity");

const complexityOptions = {
  min: 8,
  max: 255,
  lowerCase: 1,
  upperCase: 1,
  numeric: 1,
  symbol: 1,
  requirementCount: 3,
};

const dbDebugger = require("debug")("app:db");
const { User } = require("../models/user");

router.post("/", async (req, res) => {
  const { error } = validate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  let user = await User.findOne({ email: req.body.email });
  if (!user) return res.status(400).send("Invalid email or password");

  try {
    const validPassword = await bcrypt.compare(
      req.body.password,
      user.password
    );
    if (!validPassword)
      return res.status(400).send("Invalid email or password");

    const token = user.generateAuthToken();

    res.send(token);

  } catch (err) {
    res.status(500).send("Internal server error");
  }
});

function validate(req) {
  const schema = Joi.object({
    email: Joi.string().min(5).required().max(255).email(),
    password: passwordComplexity(complexityOptions).required(),
  });
  return schema.validate(req);
}

module.exports = router;
