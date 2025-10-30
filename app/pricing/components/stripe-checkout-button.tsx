"use client";

import type React from "react";
import { useState } from "react";
import { createCheckoutSession } from "@/lib/api/subscriptions";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface StripeCheckoutButtonProps {
  priceId?: string;
  price_id?: string; // Keep for backwards compatibility
  children: React.ReactNode;
  className?: string;
}

export default function StripeCheckoutButton({
  priceId,
  price_id, // backwards compatibility
  children,
  className,
}: StripeCheckoutButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async () => {
    const effectivePriceId = priceId || price_id;

    if (!effectivePriceId) {
      toast.error("Price information is not available for this plan.");
      return;
    }

    try {
      setIsLoading(true);
      const { checkout_url } = await createCheckoutSession(effectivePriceId);
      window.location.href = checkout_url;
    } catch (error) {
      toast.error(
        "An error occurred while creating the checkout session. Please try again."
      );
      console.log("Checkout session creation error:", error);
      setIsLoading(false);
    }
  };

  return (
    <Button onClick={handleCheckout} disabled={isLoading} className={className}>
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Processing...
        </>
      ) : (
        children
      )}
    </Button>
  );
}
