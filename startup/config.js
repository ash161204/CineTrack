const config = require("config");

if (!config.get("jwtPrivateKey")) {
  throw new Error("FATAL ERROR: jwtPrivateKey is not defined.");
}

if (!config.get("db.host")) {
  throw new Error("FATAL ERROR: db.host is not defined.");
}
