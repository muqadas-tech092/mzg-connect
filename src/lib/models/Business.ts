import mongoose, { Schema, type Model } from "mongoose";

const BusinessSchema = new Schema(
  {
    businessId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, required: true, index: true },
    shortIntro: { type: String, required: true },
    description: { type: String, required: true },
    logo: String,
    cover: String,
    gallery: { type: [String], default: [] },
    galleryIsStock: { type: Boolean, default: false },
    verified: { type: Boolean, default: false },
    address: String,
    mapUrl: String,
    lat: Number,
    lng: Number,
    phone: String,
    whatsapp: String,
    email: String,
    website: String,
    social: {
      facebook: String,
      instagram: String,
      tiktok: String,
      youtube: String,
      x: String,
    },
    openingHours: { type: [{ day: String, hours: String }], default: [] },
    services: { type: [String], default: [] },
    serviceItems: { type: [{ name: String, description: String, price: String, image: String, _id: false }], default: [] },
    promos: { type: [{ src: String, kind: String, title: String, _id: false }], default: [] },
    isPlaceholder: { type: Boolean, default: false },
  },
  { timestamps: true },
);

BusinessSchema.index({ name: "text", shortIntro: "text", description: "text" });

export const BusinessModel: Model<any> =
  mongoose.models.Business || mongoose.model("Business", BusinessSchema);
