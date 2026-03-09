const mongoose = require("mongoose");
const config = require("config");
const debug = require("debug")("app:db");
const winston = require("winston");

const dbHost = config.get("db.host");

mongoose
  .connect(dbHost)
  .then(() => debug(`Connected to ${dbHost}...`))
  .catch(err => {
    winston.error("Could not connect to MongoDB", err);
    process.exit(1);
  });
