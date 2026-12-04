import Router, {
  type Request,
  type Response,
  type Router as ExpressRouter,
} from "express";
import { AuthRouter } from "../module/Auth/auth.route";
import { ProductRouter } from "../module/Products/product.route";
import { SellersRouter } from "../module/Sellers/sellers.route";
import { AdminRouter } from "../module/Admin/admin.route";

const router: ExpressRouter = Router();

router.get("/health", (req: Request, res: Response) => {
  res.status(200).json({ status: "OK" });
});

router.use("/auth", AuthRouter);
router.use("/products", ProductRouter);
router.use("/sellers", SellersRouter);
router.use("/admin", AdminRouter);

export const AppRouter = router;
