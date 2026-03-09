const winston = require("winston");
// require("winston-mongodb");
const config = require("config");

// ---------- FORMAT FOR FILE + MONGODB ----------
const structuredFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// ---------- FORMAT FOR CONSOLE ----------
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: "HH:mm:ss" }),
  winston.format.printf(({ timestamp, level, message, stack }) => {
    return `${timestamp} ${level}: ${stack || message}`;
  })
);

// ---------- TRANSPORTS ----------
const consoleTransport = new winston.transports.Console({
  format: consoleFormat,
});

const fileTransport = new winston.transports.File({
  filename: "logs/app.log",
  format: structuredFormat,
});

// const mongoTransport = new winston.transports.MongoDB({
//   db: config.get("db.host"),
//   collection: "logs",
//   format: structuredFormat,
// });

// ---------- LOGGER ----------
const logger = winston.createLogger({
  level: "error",

  transports: [
    consoleTransport,
    fileTransport,
    // mongoTransport,
  ],

  // Uncaught Exceptions
  exceptionHandlers: [
    consoleTransport,
    fileTransport,
    // mongoTransport,
  ],

  // Unhandled Promise Rejections
  rejectionHandlers: [
    consoleTransport,
    fileTransport,
    // mongoTransport,
  ],
});

module.exports = logger;
