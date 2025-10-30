// This file is responsible for managing program-related interactions.

import api from "./api";
import { CredentialingProgram, DetailedCredentialingProgram } from "../types";

export async function getCredentialingPrograms(): Promise<{
  status: string;
  data: CredentialingProgram[] | null;
}> {
  try {
    const res = await api.get("/programs/");
    return { status: "success", data: res.data };
  } catch (error) {
    console.error("Error fetching credentialing programs:", error);
    return { status: "error", data: null };
  }
}

export async function getAvailablePrograms(): Promise<{
  status: string;
  data: CredentialingProgram[] | null;
}> {
  try {
    const res = await api.get("/programs/");
    return { status: "success", data: res.data };
  } catch (error) {
    console.error("Error fetching available programs:", error);
    return { status: "error", data: null };
  }
}

export async function getProgramDetails(programSlug: string): Promise<{
  status: string;
  data: DetailedCredentialingProgram | null;
}> {
  try {
    const res = await api.get(`/programs/${programSlug}/`);
    return { status: "success", data: res.data };
  } catch (error) {
    console.log("Error fetching program details:", error);
    return { status: "error", data: null };
  }
}
