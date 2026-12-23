import { NextFunction, Request, Response } from "express";
import {
  getAuthenticatedUserService,
  loginUserService,
  deleteManagerService,
  listUsersService,
  logoutUserService,
  refreshAuthService,
  registerUserService,
  updateAdminService,
} from "./auth.service";
import ErrorHandler from "../../common/errorHandler";

export const registerUserController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await registerUserService(req.body);
    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user: result.user,
      token: result.token,
      refreshToken: result.refreshToken,
    });
  } catch (error) {
    if (error instanceof ErrorHandler) {
      // Service already set a statusCode
      return next(error);
    } else {
      // Unexpected plain Error, wrap it
      return next(new ErrorHandler(500, error || "Internal Server Error"));
    }
  }
};

export const loginUserController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await loginUserService(req.body);
    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: result.user,
      token: result.token,
      refreshToken: result.refreshToken,
    });
  } catch (error) {
    if (error instanceof ErrorHandler) {
      // Service already set a statusCode
      return next(error);
    } else {
      // Unexpected plain Error, wrap it
      return next(new ErrorHandler(500, error || "Internal Server Error"));
    }
  }
};

export const currentUserController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authRequest = req as Request & { user: { id: string } };
    const user = await getAuthenticatedUserService(authRequest.user.id);
    return res.status(200).json({ success: true, user });
  } catch (error) {
    if (error instanceof ErrorHandler) {
      return next(error);
    }
    return next(
      new ErrorHandler(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
    );
  }
};

export const refreshAuthController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const refreshToken =
      req.get("X-Refresh-Token") ??
      req.get("Authorization")?.replace(/^Bearer\s+/i, "");
    if (!refreshToken) {
      return next(new ErrorHandler(401, "Refresh token is missing."));
    }
    const result = await refreshAuthService(refreshToken);
    return res.status(200).json({
      success: true,
      user: result.user,
      token: result.token,
      refreshToken: result.refreshToken,
    });
  } catch (error) {
    if (error instanceof ErrorHandler) return next(error);
    return next(
      new ErrorHandler(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
    );
  }
};

export const logoutUserController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    await logoutUserService(req.get("X-Refresh-Token"));
    return res.status(200).json({ success: true, message: "Logged out." });
  } catch (error) {
    return next(
      new ErrorHandler(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
    );
  }
};

export const listUsersController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    return res.status(200).json({
      success: true,
      users: await listUsersService(),
    });
  } catch (error) {
    return next(
      new ErrorHandler(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
    );
  }
};

export const updateAdminController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    return res.status(200).json({
      success: true,
      user: await updateAdminService(String(req.params.id), req.body),
    });
  } catch (error) {
    if (error instanceof ErrorHandler) return next(error);
    if (
      typeof error === "object" &&
      error !== null &&
      "name" in error &&
      error.name === "CastError"
    ) {
      return next(new ErrorHandler(400, "Invalid user ID."));
    }
    return next(
      new ErrorHandler(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
    );
  }
};

export const createManagerController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await registerUserService(req.body);
    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user: result.user,
      token: result.token,
      refreshToken: result.refreshToken,
    });
  } catch (error) {
    if (error instanceof ErrorHandler) {
      // Service already set a statusCode
      return next(error);
    } else {
      // Unexpected plain Error, wrap it
      return next(new ErrorHandler(500, error || "Internal Server Error"));
    }
  }
};

export const deleteManagerController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const manager = await deleteManagerService(String(req.params.id));
    return res.status(200).json({
      success: true,
      message: "Manager deleted successfully.",
      manager,
    });
  } catch (error) {
    if (error instanceof ErrorHandler) return next(error);
    if (
      typeof error === "object" &&
      error !== null &&
      "name" in error &&
      error.name === "CastError"
    ) {
      return next(new ErrorHandler(400, "Invalid manager ID."));
    }
    return next(
      new ErrorHandler(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
    );
  }
};