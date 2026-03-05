import { body, param } from "express-validator";

export const createCommentValidator = [
  body("content")
    .trim()
    .notEmpty()
    .withMessage("Comment content is required")
    .isLength({ min: 1, max: 1000 })
    .withMessage("Comment must be between 1 and 1000 characters"),
  body("post_id").isUUID().withMessage("Valid post_id is required"),
];

export const commentIdParamValidator = [
  param("id").isUUID().withMessage("Invalid comment id"),
];

export const postIdCommentParamValidator = [
  param("postId").isUUID().withMessage("Invalid post id"),
];