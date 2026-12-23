import { Router } from "express";
import { UserPaymentAccountController } from "../controllers/userPaymentAccount.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.get("/public-key", authMiddleware, UserPaymentAccountController.getPublicKey);
router.get("/", authMiddleware, UserPaymentAccountController.getAll);
router.post("/", authMiddleware, UserPaymentAccountController.create);
router.put("/:id", authMiddleware, UserPaymentAccountController.update);
router.delete("/:id", authMiddleware, UserPaymentAccountController.delete);

export default router;
