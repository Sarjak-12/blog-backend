import { Router } from "express";

import {
  createPostController,
  deletePostController,
  getAllPosts,
  getPostById,
  updatePostController,
} from "../controllers/postController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import {
  createPostValidator,
  postIdParamValidator,
  updatePostValidator,
} from "../validators/postValidators.js";

const router = Router();

router.get("/", getAllPosts);
router.get("/:id", postIdParamValidator, validateRequest, getPostById);

router.post(
  "/",
  authMiddleware,
  createPostValidator,
  validateRequest,
  createPostController
);
router.put(
  "/:id",
  authMiddleware,
  updatePostValidator,
  validateRequest,
  updatePostController
);
router.delete(
  "/:id",
  authMiddleware,
  postIdParamValidator,
  validateRequest,
  deletePostController
);

export default router;