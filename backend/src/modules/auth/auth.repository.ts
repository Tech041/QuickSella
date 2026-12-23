import bcrypt from "bcryptjs";
import { User } from "./auth.model";
import type { RegisterUserInput } from "./auth.types";

export function findUserByEmail(email: string) {
  return User.findOne({ email }).select("_id").lean();
}

export function findUserById(id: string) {
  return User.findById(id).select("_id username email role isAdmin").lean();
}

export function findUserWithPassword(email: string) {
  return User.findOne({ email }).select("+password");
}

export function findUserForRefresh(id: string) {
  return User.findById(id)
    .select("_id username email role isAdmin +refreshToken")
    .lean();
}

export function listUsers() {
  return User.find()
    .select("_id username email role isAdmin")
    .sort({ username: 1 })
    .lean();
}

export async function saveRefreshToken(userId: string, token: string) {
  const tokenHash = await bcrypt.hash(token, 10);
  return User.updateOne({ _id: userId }, { $set: { refreshToken: tokenHash } });
}

export async function clearRefreshToken(userId: string) {
  return User.updateOne({ _id: userId }, { $set: { refreshToken: null } });
}

// updating admin details
export async function updateAdmin(id: string, data: any) {
  return User.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true },
  )
    .select("_id username email role isAdmin")
    .lean();
}

export function deleteManagerById(id: string) {
  return User.findOneAndDelete({ _id: id, role: "manager" })
    .select("_id username email role")
    .lean();
}

export async function createUser(input: RegisterUserInput) {
  const user = new User(input);
  return user.save();
}
