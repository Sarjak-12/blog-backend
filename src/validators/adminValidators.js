import { body, param } from "express-validator";

export const userIdParamValidator = [
  param("userId").isUUID().withMessage("Invalid user id"),
];

export const postIdAdminParamValidator = [
  param("postId").isUUID().withMessage("Invalid post id"),
];

export const commentIdAdminParamValidator = [
  param("commentId").isUUID().withMessage("Invalid comment id"),
];

export const updateRoleValidator = [
  ...userIdParamValidator,
  body("role")
    .isIn(["user", "admin"])
    .withMessage("Role must be either user or admin"),
];