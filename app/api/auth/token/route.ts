import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("access")?.value;

    if (!accessToken) {
      return NextResponse.json({ error: "No access token found" }, { status: 401 });
    }

    return NextResponse.json({ token: accessToken });
  } catch (error) {
    console.error("Error getting access token:", error);
    return NextResponse.json({ error: "Failed to get access token" }, { status: 500 });
  }
}
