const admin = require('../middleware/admin');
const auth = require('../middleware/auth');
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const dbDebugger = require("debug")("app:db");
const { Customer } = require("../models/customer");
const { validateCustomer : validate } = require('../models/customer');

router.get("/", auth , async (req, res) => {
  try {
    const customers = await Customer.find().sort("name");
    res.send(customers);
  } catch (err) {
    dbDebugger("Error", err.message);
  }
});

router.get("/:id", auth , async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer)
      return res.status(404).send("The customer ID is not available");

    res.send(customer);
  } catch (err) {
    dbDebugger("Error", err.message);
  }
});

router.post("/", auth , async (req, res) => {
  const { error } = validate(req.body);

  if (error) return res.status(400).send(error.details[0].message);

  try {
    const customer = await new Customer({
      name: req.body.name,
      isGold: req.body.isGold || false,
      phone: req.body.phone,
    }).save();
    res.send(customer);
  } catch (err) {
    res.status(500).send("Internal server error");
  }
});

router.put("/:id", auth , async (req, res) => {
  const { error } = validate(req.body);

  if (error) return res.status(400).send(error.details[0].message);

  try {
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        isGold: req.body.isGold,
        phone: req.body.phone,
      },
      {
        new: true,
      }
    );

    if (!customer) return res.status(404).send("The genre is not available");

    res.send(customer);
  } catch (err) {
    dbDebugger("Error", err.message);
  }
});

router.delete("/:id", [auth,admin] , async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);

    if (!customer) return res.status(404).send("The genre is not available");

    res.send(customer);
  } catch (err) {
    dbDebugger("Error", err.message);
  }
});

module.exports = router;
