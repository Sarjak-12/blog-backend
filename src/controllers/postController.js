import { v4 as uuidv4 } from "uuid";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  createPost,
  deletePostById,
  findPostById,
  listPosts,
  updatePost,
} from "../models/postModel.js";
import { listCommentsByPostId } from "../models/commentModel.js";

export const getAllPosts = asyncHandler(async (req, res) => {
  const posts = await listPosts();
  const search = req.query.search?.trim().toLowerCase();

  const filteredPosts = search
    ? posts.filter(
        (post) =>
          post.title.toLowerCase().includes(search) ||
          post.content.toLowerCase().includes(search) ||
          post.author_name.toLowerCase().includes(search)
      )
    : posts;

  res.status(200).json({
    success: true,
    data: filteredPosts,
  });
});

export const getPostById = asyncHandler(async (req, res) => {
  const post = await findPostById(req.params.id);

  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  const comments = await listCommentsByPostId(post.id);

  res.status(200).json({
    success: true,
    data: {
      ...post,
      comments,
    },
  });
});

export const createPostController = asyncHandler(async (req, res) => {
  const { title, content, image_url = null } = req.body;

  const createdPost = await createPost({
    id: uuidv4(),
    title,
    content,
    image_url,
    author_id: req.user.id,
  });

  res.status(201).json({
    success: true,
    message: "Post created successfully",
    data: createdPost,
  });
});

export const updatePostController = asyncHandler(async (req, res) => {
  const existingPost = await findPostById(req.params.id);

  if (!existingPost) {
    throw new ApiError(404, "Post not found");
  }

  const canEdit =
    existingPost.author_id === req.user.id || req.user.role === "admin";

  if (!canEdit) {
    throw new ApiError(403, "You can only edit your own post");
  }

  const title = req.body.title ?? existingPost.title;
  const content = req.body.content ?? existingPost.content;
  const image_url =
    req.body.image_url === undefined
      ? existingPost.image_url
      : req.body.image_url || null;

  const updatedPost = await updatePost({
    id: existingPost.id,
    title,
    content,
    image_url,
  });

  res.status(200).json({
    success: true,
    message: "Post updated successfully",
    data: updatedPost,
  });
});

export const deletePostController = asyncHandler(async (req, res) => {
  const post = await findPostById(req.params.id);

  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  const canDelete =
    post.author_id === req.user.id || req.user.role === "admin";

  if (!canDelete) {
    throw new ApiError(403, "You can only delete your own post");
  }

  await deletePostById(post.id);

  res.status(200).json({
    success: true,
    message: "Post deleted successfully",
  });
});