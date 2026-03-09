const winston = require('winston');
const express = require("express");
const app = express();
const debug = require("debug")("app:db");

require("./startup/routes")(app);
require('./startup/config');
require('./startup/db');
require('./startup/validation');
require('./startup/prod')(app);

const port = process.env.PORT || 3000;
const server = app.listen(port, () => debug(`Listening to port${port}....`));

module.exports = server;
