"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MemberProfile } from "@/components/members/member-profile";
import { SubscriptionStatus } from "@/components/members/subscription-status";
import { SubscriptionHistory } from "@/components/members/subscription-history";
import { MemberForm } from "@/components/forms/member-form";
import { SubscriptionForm } from "@/components/forms/subscription-form";
import { ArrowLeft, Loader2 } from "lucide-react";
import type { MemberDetail } from "@/types";

export default function MemberDetailPage() {
  const params = useParams();
  const router = useRouter();
  const memberId = params.id as string;

  const [member, setMember] = useState<MemberDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isSubscriptionDialogOpen, setIsSubscriptionDialogOpen] = useState(false);

  const fetchMember = async () => {
    try {
      const response = await fetch(`/api/members/${memberId}`);

      if (response.status === 404) {
        notFound();
      }

      if (!response.ok) {
        throw new Error("Failed to fetch member");
      }

      const data = await response.json();
      setMember(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMember();
  }, [memberId]);

  const handleEditSuccess = () => {
    setIsEditDialogOpen(false);
    fetchMember();
  };

  const handleAddSubscription = () => {
    setIsSubscriptionDialogOpen(true);
  };

  const handleSubscriptionSuccess = () => {
    setIsSubscriptionDialogOpen(false);
    fetchMember();
  };

  const handleCancelSubscription = async () => {
    if (!member?.activeSubscription) return;

    const confirmed = confirm("Are you sure you want to cancel this subscription?");
    if (!confirmed) return;

    try {
      const response = await fetch(`/api/subscriptions/${member.activeSubscription.id}/cancel`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to cancel subscription");
      }

      fetchMember();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to cancel subscription");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <p className="text-destructive">{error}</p>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
      </div>
    );
  }

  if (!member) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <MemberProfile
            member={member}
            onEdit={() => setIsEditDialogOpen(true)}
          />
        </div>

        <div className="space-y-6">
          <SubscriptionStatus
            subscription={member.activeSubscription}
            onAddSubscription={handleAddSubscription}
            onCancelSubscription={member.activeSubscription ? handleCancelSubscription : undefined}
          />

          <SubscriptionHistory subscriptions={member.subscriptionHistory} />
        </div>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Member</DialogTitle>
          </DialogHeader>
          <MemberForm member={member} onSuccess={handleEditSuccess} />
        </DialogContent>
      </Dialog>

      <Dialog open={isSubscriptionDialogOpen} onOpenChange={setIsSubscriptionDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {member.activeSubscription ? "Renew / Extend Subscription" : "Add Subscription"}
            </DialogTitle>
          </DialogHeader>
          <SubscriptionForm
            memberId={memberId}
            onSuccess={handleSubscriptionSuccess}
            onCancel={() => setIsSubscriptionDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
