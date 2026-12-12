module.exports = function (validator) {
  return (req, res, next) => {
    const result = validator(req.body);

    if (!result.success) {
      return res.status(400).send(result.error.issues[0].message);
    }

    next();
  };
};
