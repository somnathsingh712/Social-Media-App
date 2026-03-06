const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    // 1️⃣ Get Authorization header
    const authHeader = req.headers.authorization;

    // 2️⃣ Check header format
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ msg: "Not authenticated" });
    }

    // 3️⃣ Extract token
    const token = authHeader.split(" ")[1];

    // 4️⃣ Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // 5️⃣ Attach userId to request
    req.userId = decoded.id;

    // 6️⃣ Continue
    next();

  } catch (err) {
    return res
      .status(403)
      .json({ msg: "Token is invalid" });
  }
};

module.exports = authMiddleware;
