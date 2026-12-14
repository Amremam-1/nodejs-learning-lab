require("dotenv").config();

const express = require("express");
const winston = require("winston");

const app = express();

// Initialize application configuration
require("./startup/config")();

// Initialize logging
require("./startup/logging")();

// Initialize production middleware
require("./startup/prod")(app);

// Configure routes
require("./startup/routes")(app);

// Connect to database

async function startServer() {
  // Wait for the database connection.
  await require("./startup/db")();

  // Jest can run multiple test suites in parallel.
  // Using the same port may cause an EADDRINUSE error.

  // In the test environment, we use port 0 to let
  // the operating system assign an available port.

  const port = process.env.NODE_ENV === "test" ? 0 : process.env.PORT || 3000;

  return app.listen(port, () => {
    winston.info(`Listening on port ${port}`);
  });
}

// Start the server only when running index.js directly.
if (require.main === module) {
  startServer().catch((error) => {
    winston.error("Failed to connect to MongoDB", error);
    process.exit(1);
  });
}

// Export the function to use it in integration tests.
module.exports = startServer;
