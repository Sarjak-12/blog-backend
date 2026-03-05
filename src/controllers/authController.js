import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  clearUserRefreshTokenHash,
  createUser,
  findUserByEmail,
  findUserById,
  findUserByIdWithSecrets,
  updateUserRefreshTokenHash,
} from "../models/userModel.js";
import {
  getRefreshCookieClearOptions,
  getRefreshCookieOptions,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/tokenUtils.js";

const issueAuthTokens = async (user) => {
  // Access token is short-lived; refresh token is rotated and stored hashed.
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  const refreshHash = await bcrypt.hash(refreshToken, 10);
  await updateUserRefreshTokenHash(user.id, refreshHash);

  return { accessToken, refreshToken };
};

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  created_at: user.created_at,
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    throw new ApiError(409, "Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await createUser({
    id: uuidv4(),
    name,
    email,
    password: hashedPassword,
  });

  const { accessToken, refreshToken } = await issueAuthTokens(user);

  res.cookie("refreshToken", refreshToken, getRefreshCookieOptions());

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: {
      user: sanitizeUser(user),
      accessToken,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await findUserByEmail(email);
  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    throw new ApiError(401, "Invalid credentials");
  }

  const { accessToken, refreshToken } = await issueAuthTokens(user);

  res.cookie("refreshToken", refreshToken, getRefreshCookieOptions());

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      user: sanitizeUser(user),
      accessToken,
    },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    throw new ApiError(401, "Refresh token is missing");
  }

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch (error) {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const user = await findUserByIdWithSecrets(payload.sub);
  if (!user || !user.refresh_token_hash) {
    throw new ApiError(401, "Refresh session not found");
  }

  const tokenMatches = await bcrypt.compare(token, user.refresh_token_hash);
  if (!tokenMatches) {
    throw new ApiError(401, "Refresh token mismatch");
  }

  const safeUser = sanitizeUser(user);
  const { accessToken, refreshToken } = await issueAuthTokens(safeUser);

  res.cookie("refreshToken", refreshToken, getRefreshCookieOptions());

  res.status(200).json({
    success: true,
    message: "Token refreshed",
    data: {
      user: safeUser,
      accessToken,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;

  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      await clearUserRefreshTokenHash(payload.sub);
    } catch (error) {
      // Token may already be expired/invalid; cookie is still cleared.
    }
  }

  res.clearCookie("refreshToken", getRefreshCookieClearOptions());

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await findUserById(req.user.id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  res.status(200).json({
    success: true,
    data: user,
  });
});
