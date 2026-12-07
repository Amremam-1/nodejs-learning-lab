require("dotenv").config();

const express = require("express");
const winston = require("winston");

const app = express();

// Initialize application configuration
require("./startup/config")();

// Initialize logging
require("./startup/logging")();

// Configure routes
require("./startup/routes")(app);

// Connect to database

async function startServer() {
  // Wait for the database connection.
  await require("./startup/db")();

  const port = process.env.PORT || 3000;
  // Start the server and return the server object.
  return app.listen(port, () => {
    winston.info(`Listening on port ${port}`);
  });
}

// Start the server only when running index.js directly.
if (require.main === "module") {
  startServer().catch((error) => {
    winston.error("Failed to connect to MongoDB", error);
    process.exit(1);
  });
}

// Export the function to use it in integration tests.
module.exports = startServer;
