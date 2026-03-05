import { v4 as uuidv4 } from "uuid";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  createComment,
  deleteCommentById,
  findCommentById,
  listCommentsByPostId,
} from "../models/commentModel.js";
import { findPostById } from "../models/postModel.js";

export const createCommentController = asyncHandler(async (req, res) => {
  const { content, post_id } = req.body;

  const post = await findPostById(post_id);
  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  const comment = await createComment({
    id: uuidv4(),
    content,
    post_id,
    user_id: req.user.id,
  });

  res.status(201).json({
    success: true,
    message: "Comment added successfully",
    data: comment,
  });
});

export const getCommentsByPostController = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const post = await findPostById(postId);
  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  const comments = await listCommentsByPostId(postId);

  res.status(200).json({
    success: true,
    data: comments,
  });
});

export const deleteCommentController = asyncHandler(async (req, res) => {
  const comment = await findCommentById(req.params.id);

  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  const canDelete =
    comment.user_id === req.user.id || req.user.role === "admin";

  if (!canDelete) {
    throw new ApiError(403, "You can only delete your own comment");
  }

  await deleteCommentById(comment.id);

  res.status(200).json({
    success: true,
    message: "Comment deleted successfully",
  });
});