import { Router, type IRouter } from "express";
import healthRouter from "./health";
import associadosRouter from "./associados";

const router: IRouter = Router();

router.use(healthRouter);
router.use(associadosRouter);

export default router;
