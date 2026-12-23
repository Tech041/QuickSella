import { model, Schema } from "mongoose";
import bcrypt from "bcryptjs";
import type { IUser } from "./auth.types";

const userSchema = new Schema<IUser>({
  username: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: { type: String, required: true, select: false },
  isAdmin: { type: Boolean, default: false },
  role: { type: String, enum: ["manager", "admin"], default: "manager" },
  refreshToken: { type: String, default: null, select: false },
});

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
export const User = model<IUser>("User", userSchema);
