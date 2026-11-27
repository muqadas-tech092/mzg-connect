import mongoose, { Schema, type Model } from "mongoose";

/** A business-listing request from the public form. Never shown on the site until an admin turns it into a Business record. */
const ListingRequestSchema = new Schema(
  {
    businessName: { type: String, required: true },
    ownerName: { type: String, required: true },
    category: { type: String, required: true },
    whatsapp: { type: String, required: true },
    phone: String,
    address: String,
    mapUrl: String,
    description: String,
    services: { type: [String], default: [] },
    facebook: String,
    instagram: String,
    consent: { type: Boolean, required: true },
    lang: { type: String, enum: ["en", "ur"], default: "en" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
  },
  { timestamps: true },
);

export const ListingRequestModel: Model<any> =
  mongoose.models.ListingRequest || mongoose.model("ListingRequest", ListingRequestSchema);
