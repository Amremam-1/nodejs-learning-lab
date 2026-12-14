const winston = require("winston"); // logging messages

module.exports = function () {
  // Handle uncaught exceptions (unexpected errors that occur outside the normal error-handling flow).
  // This mainly handles synchronous errors that are not caught by try/catch.
  // process.on("uncaughtException", (error) => {
  //   winston.error(error.message, error);
  //   process.exit(1);
  // });

  winston.exceptions.handle(
    new winston.transports.File({
      filename: "uncaughtExceptions.log",
    }),
  );

  // Handle unhandled promise rejections.
  // This happens when a Promise is rejected and no catch handler is provided.
  // In Node.js, an unhandled rejection can be converted into an uncaught exception.
  // process.on("unhandledRejection", (ex) => {
  //   winston.error(ex.message, ex);
  //   process.exit(1);
  // });

  winston.rejections.handle(
    new winston.transports.File({
      filename: "unhandledRejections.log",
    }),
  );
  // Simulate an unhandled promise rejection.
  // const p = Promise.reject(new Error("Somthing  failed"));
  // p.then(() => console.log("Done"));

  winston.add(
    new winston.transports.File({
      filename: "logfile.log",
    }),
  );

  // Display application logs in the terminal
  // and cloud hosting dashboards such as Render.
  winston.add(
    new winston.transports.Console({
      format: winston.format.simple(),
    }),
  );
};
