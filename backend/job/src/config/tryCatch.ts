import type { Request, Response, NextFunction, RequestHandler } from "express";
import ErrorHandler from "./errorHandler.js";
import type { authRequested } from "../middleware/auth.js";

export type ICont = (
  req: authRequested,
  res: Response,
  next: NextFunction,
) => Promise<Response | void>;

export const TryCatch =
  (controller: ICont): RequestHandler =>
  async (req, res, next) => {
    try {
      await controller(req, res, next);
    } catch (err: unknown) {
      if (err instanceof ErrorHandler) {
        return res.status(err.statusCode).json({
          message: err.message,
        });
      }
      return res.status(500).json({
        message: err instanceof Error ? err.message : " internal server",
      });
    }
  };
