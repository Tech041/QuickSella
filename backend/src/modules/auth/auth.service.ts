import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../../../config/default";
import ErrorHandler from "../../common/errorHandler";
import type {
  AuthResult,
  LoginUserInput,
  RegisterUserInput,
} from "./auth.types";
import {
  clearRefreshToken,
  createUser,
  deleteManagerById,
  findUserByEmail,
  findUserById,
  findUserForRefresh,
  findUserWithPassword,
  listUsers,
  saveRefreshToken,
  updateAdmin,
} from "./auth.repository";

const REFRESH_TOKEN_USE = "refresh";

interface RefreshTokenClaims {
  id: string;
  role: "manager" | "admin";
  isAdmin: boolean;
  tokenUse: typeof REFRESH_TOKEN_USE;
}

async function createAuthResult(user: {
  id: string;
  username: string;
  email: string;
  role: "manager" | "admin";
  isAdmin: boolean;
}): Promise<AuthResult> {
  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
      isAdmin: user.isAdmin,
      tokenUse: "access",
    },
    config.jwtSecret,
    { expiresIn: "1m" },
  );
  const refreshToken = jwt.sign(
    {
      id: user.id,
      role: user.role,
      isAdmin: user.isAdmin,
      tokenUse: REFRESH_TOKEN_USE,
    },
    config.jwtSecret,
    { expiresIn: "24h" },
  );
  const result = await saveRefreshToken(user.id, refreshToken);
  if (result.matchedCount !== 1) {
    throw new ErrorHandler(401, "Session is no longer valid.");
  }

  return {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      isAdmin: user.isAdmin,
    },
    token,
    refreshToken,
  };
}

export async function registerUserService(
  input: RegisterUserInput,
): Promise<AuthResult> {
  if (await findUserByEmail(input.email)) {
    throw new ErrorHandler(409, "An account with this email already exists.");
  }

  try {
    const user = await createUser(input);
    return createAuthResult({
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
      isAdmin: user.isAdmin,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new ErrorHandler(409, "An account with this email already exists.");
    }
    throw error;
  }
}

export async function loginUserService(
  input: LoginUserInput,
): Promise<AuthResult> {
  const user = await findUserWithPassword(input.email);
  if (!user || !(await bcrypt.compare(input.password, user.password))) {
    throw new ErrorHandler(401, "Invalid email or password.");
  }

  return createAuthResult({
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
    isAdmin: user.isAdmin,
  });
}

export async function refreshAuthService(refreshToken: string) {
  let claims: RefreshTokenClaims;
  try {
    claims = jwt.verify(refreshToken, config.jwtSecret) as typeof claims;
  } catch (error) {
    console.warn(
      "[auth] Refresh token JWT verification failed:",
      error instanceof Error ? error.name : "UnknownError",
    );
    throw new ErrorHandler(401, "Refresh token is invalid or expired.");
  }

  if (
    !claims.id ||
    (claims.role !== "manager" && claims.role !== "admin") ||
    typeof claims.isAdmin !== "boolean" ||
    claims.tokenUse !== REFRESH_TOKEN_USE
  ) {
    console.warn("[auth] Refresh token claims are invalid.");
    throw new ErrorHandler(401, "Refresh token is invalid or expired.");
  }

  const user = await findUserForRefresh(claims.id);
  if (!user) {
    console.warn("[auth] Refresh token user was not found.");
    throw new ErrorHandler(401, "Refresh token is invalid or expired.");
  }
  if (!user.refreshToken) {
    console.warn("[auth] No refresh token is stored for the user.");
    throw new ErrorHandler(401, "Refresh token is invalid or expired.");
  }
  if (!(await bcrypt.compare(refreshToken, user.refreshToken))) {
    console.warn("[auth] Refresh token does not match the stored token.");
    throw new ErrorHandler(401, "Refresh token is invalid or expired.");
  }

  return createAuthResult({
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
    isAdmin: user.isAdmin,
  });
}

export async function logoutUserService(refreshToken?: string) {
  if (!refreshToken) return;

  let claims: { id?: string; tokenUse?: string };
  try {
    const decoded = jwt.verify(refreshToken, config.jwtSecret, {
      ignoreExpiration: true,
    });
    if (typeof decoded === "string") return;
    claims = decoded as typeof claims;
  } catch {
    return;
  }

  if (!claims.id || claims.tokenUse !== REFRESH_TOKEN_USE) return;
  const user = await findUserForRefresh(claims.id);
  if (
    user?.refreshToken &&
    (await bcrypt.compare(refreshToken, user.refreshToken))
  ) {
    await clearRefreshToken(user._id.toString());
  }
}

export async function getAuthenticatedUserService(userId: string) {
  const user = await findUserById(userId);
  if (!user) {
    throw new ErrorHandler(401, "Session is no longer valid.");
  }

  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
    isAdmin: user.isAdmin,
  };
}

export async function listUsersService() {
  const users = await listUsers();
  return users.map((user) => ({
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
    isAdmin: user.isAdmin,
  }));
}

export async function updateAdminService(
  userId: string,
  data: { email: string; password: string },
) {
  const user = await updateAdmin(userId, data);
  if (!user) {
    throw new ErrorHandler(404, "User not found.");
  }

  return createAuthResult({
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role,
    isAdmin: user.isAdmin,
  });
}

export async function deleteManagerService(userId: string) {
  const manager = await deleteManagerById(userId);
  if (!manager) {
    throw new ErrorHandler(404, "Manager not found.");
  }

  return {
    id: manager._id.toString(),
    username: manager.username,
    email: manager.email,
    role: manager.role,
  };
}
