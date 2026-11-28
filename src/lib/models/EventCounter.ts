import mongoose, { Schema, type Model } from "mongoose";

/** Anonymous daily counters per business and event type. No IP, no user id, nothing personal is stored. */
const EventCounterSchema = new Schema(
  {
    slug: { type: String, required: true, index: true },
    type: { type: String, enum: ["view", "whatsapp", "enquiry", "call", "directions"], required: true },
    day: { type: String, required: true }, // YYYY-MM-DD (UTC)
    count: { type: Number, default: 0 },
  },
  { timestamps: false },
);
EventCounterSchema.index({ slug: 1, type: 1, day: 1 }, { unique: true });

export const EventCounterModel: Model<any> =
  mongoose.models.EventCounter || mongoose.model("EventCounter", EventCounterSchema);
