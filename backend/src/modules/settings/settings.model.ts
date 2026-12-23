import { model, Schema } from "mongoose";
import type { ISettings } from "./settings.types";

const settingsSchema = new Schema<ISettings>(
  {
    key: { type: String, enum: ["pharmacy"], required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 200 },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    address: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true },
);

export const Settings = model<ISettings>("Settings", settingsSchema);
