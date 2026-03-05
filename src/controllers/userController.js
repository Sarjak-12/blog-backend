import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { findUserById } from "../models/userModel.js";
import { listPostsByAuthor } from "../models/postModel.js";

export const getProfile = asyncHandler(async (req, res) => {
  const user = await findUserById(req.user.id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const posts = await listPostsByAuthor(req.user.id);

  res.status(200).json({
    success: true,
    data: {
      user,
      posts,
    },
  });
});