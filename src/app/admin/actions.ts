"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDB, hasDatabase } from "@/lib/db";
import { ListingRequestModel } from "@/lib/models/ListingRequest";

const COOKIE = "mzg_admin";
const token = (secret: string) => createHash("sha256").update("mzg-admin:" + secret).digest("hex");

/** True only when ADMIN_SECRET is configured and the visitor holds the matching cookie. */
export async function isAdmin(): Promise<boolean> {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return false;
  const have = (await cookies()).get(COOKIE)?.value ?? "";
  const want = token(secret);
  return have.length === want.length && timingSafeEqual(Buffer.from(have), Buffer.from(want));
}

export async function login(formData: FormData) {
  const secret = process.env.ADMIN_SECRET;
  const given = String(formData.get("secret") ?? "");
  if (!secret || given !== secret) redirect("/admin?e=1");
  (await cookies()).set(COOKIE, token(secret), { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/admin", maxAge: 60 * 60 * 8 });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
  redirect("/admin");
}

export async function setStatus(formData: FormData) {
  if (!(await isAdmin()) || !hasDatabase()) redirect("/admin");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (/^[a-f0-9]{24}$/i.test(id) && ["pending", "approved", "rejected"].includes(status)) {
    await connectDB();
    await ListingRequestModel.updateOne({ _id: id }, { $set: { status } });
  }
  redirect("/admin");
}
