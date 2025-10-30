// Re-export all types from the organized types folder
//
// Usage examples:
//
// Import from main types file (recommended for backward compatibility):
// import { User, LoginCredentials, CpdActivity } from "@/lib/types";
//
// Import from specific type modules (recommended for better organization):
// import { User, AuthState } from "@/lib/types/auth";
// import { CredentialingProgram } from "@/lib/types/programs";
// import { CPDLogEntry } from "@/lib/types/cpd-log-entries";
//
export * from "./types/index";
