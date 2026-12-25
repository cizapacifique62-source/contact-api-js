const AppError = require("../errors/AppError");
const jwt = require("jsonwebtoken");

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const isOperational = Boolean(err.isOperational);

  if (!isOperational || statusCode >= 500) {
    console.error("[ERROR]", err);
  }
  return res.status(statusCode).json({
    message: isOperational ? err.message : "Erreur interne au serveur",
  });
}

function authenticate(req, res, next) {
  try {
    const authorization = req.headers.authorization;
    if (!authorization) {
      return next(new AppError("Authentification necessaire", 401));
    }
    const [type, token] = authorization.split(" ");
    if (type !== "Bearer" || !token) {
      return next(new AppError("Format du jeton incorrect", 401));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    req.user = {
      id: decoded.sub,
    };
    return next();
  } catch (err) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return next(new AppError("Jeton invalide ou expire", 401));
    }
    return next(err);
  }
}
module.exports = { errorHandler, authenticate };
