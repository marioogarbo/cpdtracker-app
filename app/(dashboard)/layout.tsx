import ProtectedSubscriptionRoute from "@/contexts/subscribe-context";
import { AppSidebar } from "@/components/layouts/AppSidebar";
import { SiteHeader } from "@/components/layouts/SiteHeader";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import Chatbot from "@/components/chatbot";

export default function ProfessionalLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedSubscriptionRoute>
      <SidebarProvider defaultOpen={false}>
        <AppSidebar />
        <SidebarInset className="bg-gray-50">
          <SiteHeader />
          {children}
          <Chatbot />
        </SidebarInset>
      </SidebarProvider>
    </ProtectedSubscriptionRoute>
  );
}
