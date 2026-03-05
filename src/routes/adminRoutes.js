import { Router } from "express";

import {
  adminDeleteCommentController,
  adminDeletePostController,
  getDashboardStats,
  getUsersList,
  updateUserRoleController,
} from "../controllers/adminController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import {
  commentIdAdminParamValidator,
  postIdAdminParamValidator,
  updateRoleValidator,
} from "../validators/adminValidators.js";

const router = Router();

router.use(authMiddleware, roleMiddleware("admin"));

router.get("/dashboard", getDashboardStats);
router.get("/users", getUsersList);
router.patch("/users/:userId/role", updateRoleValidator, validateRequest, updateUserRoleController);
router.delete(
  "/posts/:postId",
  postIdAdminParamValidator,
  validateRequest,
  adminDeletePostController
);
router.delete(
  "/comments/:commentId",
  commentIdAdminParamValidator,
  validateRequest,
  adminDeleteCommentController
);

export default router;