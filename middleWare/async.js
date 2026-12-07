module.exports = function (hander) {
  return async (req, res, next) => {
    try {
      await hander(req, res);
    } catch (error) {
      next(error);
    }
  };
};
