"use server";

import { cookies } from "next/headers";
import api from "./api/api";

export async function authLogout() {
  try {
    await api.post("/auth/logout/");
    const cookieStore = await cookies();
    cookieStore.delete("access");
    cookieStore.delete("refresh");
    return { status: "success" };
  } catch {
    return { status: "error", message: "Logout failed. Please try again." };
  }
}
