import { body, param } from "express-validator";

export const postIdParamValidator = [
  param("id").isUUID().withMessage("Invalid post id"),
];

export const createPostValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ min: 3, max: 150 })
    .withMessage("Title must be between 3 and 150 characters")
    .escape(),
  body("content")
    .trim()
    .notEmpty()
    .withMessage("Content is required")
    .isLength({ min: 10, max: 10000 })
    .withMessage("Content must be between 10 and 10000 characters"),
  body("image_url")
    .optional({ nullable: true, checkFalsy: true })
    .isURL()
    .withMessage("image_url must be a valid URL"),
];

export const updatePostValidator = [
  ...postIdParamValidator,
  body("title")
    .optional()
    .trim()
    .isLength({ min: 3, max: 150 })
    .withMessage("Title must be between 3 and 150 characters")
    .escape(),
  body("content")
    .optional()
    .trim()
    .isLength({ min: 10, max: 10000 })
    .withMessage("Content must be between 10 and 10000 characters"),
  body("image_url")
    .optional({ nullable: true, checkFalsy: true })
    .isURL()
    .withMessage("image_url must be a valid URL"),
];