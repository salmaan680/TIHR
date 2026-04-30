const authorize = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    const error = new Error('Access denied for this action');
    error.statusCode = 403;
    return next(error);
  }

  return next();
};

module.exports = {
  authorize,
};
