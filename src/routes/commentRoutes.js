import { Router } from "express";

import {
  createCommentController,
  deleteCommentController,
  getCommentsByPostController,
} from "../controllers/commentController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import {
  commentIdParamValidator,
  createCommentValidator,
  postIdCommentParamValidator,
} from "../validators/commentValidators.js";

const router = Router();

router.get(
  "/post/:postId",
  postIdCommentParamValidator,
  validateRequest,
  getCommentsByPostController
);
router.post(
  "/",
  authMiddleware,
  createCommentValidator,
  validateRequest,
  createCommentController
);
router.delete(
  "/:id",
  authMiddleware,
  commentIdParamValidator,
  validateRequest,
  deleteCommentController
);

export default router;