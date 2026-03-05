import ApiError from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/tokenUtils.js";

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ApiError(401, "Authorization token is required");
    }

    const token = authHeader.split(" ")[1];
    const payload = verifyAccessToken(token);

    req.user = {
      id: payload.sub,
      role: payload.role,
      name: payload.name,
      email: payload.email,
    };

    next();
  } catch (error) {
    next(new ApiError(401, "Invalid or expired access token"));
  }
};

export default authMiddleware;