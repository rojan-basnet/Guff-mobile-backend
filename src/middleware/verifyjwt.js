import jwt from "jsonwebtoken";

export const verifyJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")){
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_A_SECRET);
    req.user =payload;//fix thes make jwt have user id

    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
