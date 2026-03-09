const auth = require("../middleware/auth");
const admin = require("../middleware/admin");
const isValidObjectId = require('../middleware/validateObjectId');
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const validator = require('../middleware/validate');


const dbDebugger = require("debug")("app:db");
const { Genre } = require("../models/genre");
const { validateGenre: validate } = require("../models/genre");

router.get("/", async (req, res) => {
  const genres = await Genre.find().sort("name");
  res.send(genres);
});

router.get("/:id", isValidObjectId,  async (req, res) => {

    const genre = await Genre.findById(req.params.id);

    if (!genre) return res.status(404).send("The genre is not available");

    res.send(genre);
});

router.post("/", [auth,validator(validate)] ,async (req, res) => {
    const genre = await new Genre({ name: req.body.name }).save();
    res.send(genre);
});

router.put("/:id", [ auth, validator(validate), isValidObjectId ], async (req, res) => {
    const genre = await Genre.findByIdAndUpdate(
      req.params.id,
      { name: req.body.name },
      {
        new: true,
      }
    );

    if (!genre) return res.status(404).send("The genre is not available");

    res.send(genre);
});

router.delete("/:id", [auth, admin, isValidObjectId], async (req, res) => {
    const genre = await Genre.findByIdAndDelete(req.params.id);

    if (!genre) return res.status(404).send("The genre is not available");

    res.send(genre);
});

module.exports = router;
