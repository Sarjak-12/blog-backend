import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { countUsers, listUsers, updateUserRole } from "../models/userModel.js";
import {
  countPosts,
  deletePostById,
  findPostById,
} from "../models/postModel.js";
import {
  countComments,
  deleteCommentById,
  findCommentById,
} from "../models/commentModel.js";

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalPosts, totalComments] = await Promise.all([
    countUsers(),
    countPosts(),
    countComments(),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      totalPosts,
      totalComments,
    },
  });
});

export const getUsersList = asyncHandler(async (req, res) => {
  const users = await listUsers();

  res.status(200).json({
    success: true,
    data: users,
  });
});

export const updateUserRoleController = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { role } = req.body;

  if (req.user.id === userId) {
    throw new ApiError(400, "You cannot change your own role");
  }

  const updatedUser = await updateUserRole(userId, role);

  if (!updatedUser) {
    throw new ApiError(404, "User not found");
  }

  res.status(200).json({
    success: true,
    message: "User role updated",
    data: updatedUser,
  });
});

export const adminDeletePostController = asyncHandler(async (req, res) => {
  const post = await findPostById(req.params.postId);

  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  await deletePostById(post.id);

  res.status(200).json({
    success: true,
    message: "Post deleted by admin",
  });
});

export const adminDeleteCommentController = asyncHandler(async (req, res) => {
  const comment = await findCommentById(req.params.commentId);

  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  await deleteCommentById(comment.id);

  res.status(200).json({
    success: true,
    message: "Comment deleted by admin",
  });
});
