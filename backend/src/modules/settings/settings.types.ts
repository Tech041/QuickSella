import type { Document } from "mongoose";

export interface ISettings extends Document {
  key: "pharmacy";
  name: string;
  phone: string;
  address: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PharmacySettings {
  name: string;
  phone: string;
  address: string;
}
