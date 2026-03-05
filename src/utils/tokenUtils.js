import jwt from "jsonwebtoken";

const getAccessTtl = () => process.env.JWT_ACCESS_EXPIRES_IN || "15m";
const getRefreshTtl = () => process.env.JWT_REFRESH_EXPIRES_IN || "7d";

export const getRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/api/auth/refresh",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

export const getRefreshCookieClearOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/api/auth/refresh",
});

export const signAccessToken = (user) =>
  jwt.sign(
    {
      sub: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: getAccessTtl() }
  );

export const signRefreshToken = (user) =>
  jwt.sign(
    {
      sub: user.id,
      type: "refresh",
    },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: getRefreshTtl() }
  );

export const verifyAccessToken = (token) =>
  jwt.verify(token, process.env.JWT_ACCESS_SECRET);

export const verifyRefreshToken = (token) =>
  jwt.verify(token, process.env.JWT_REFRESH_SECRET);
