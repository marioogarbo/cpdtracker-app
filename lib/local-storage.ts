// This file is responsible for managing local storage interactions.

export async function getSidebarState(defaultOpen: boolean): Promise<boolean> {
  if (typeof window === "undefined") {
    return defaultOpen;
  }

  try {
    const savedState = localStorage.getItem("sidebar:state");
    if (savedState !== null) {
      return savedState === "true";
    }
  } catch (error) {
    console.warn("Failed to read sidebar state from localStorage:", error);
  }
  return defaultOpen;
}

export function setSidebarState(isOpen: boolean): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem("sidebar:state", isOpen.toString());
  } catch (error) {
    console.warn("Failed to save sidebar state to localStorage:", error);
  }
}
