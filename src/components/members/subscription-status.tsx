"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, getDaysUntil } from "@/lib/utils";
import { CreditCard, Plus, X } from "lucide-react";
import type { SubscriptionWithPlan } from "@/types";

interface SubscriptionStatusProps {
  subscription: SubscriptionWithPlan | null;
  onAddSubscription: () => void;
  onCancelSubscription?: () => void;
}

export function SubscriptionStatus({
  subscription,
  onAddSubscription,
  onCancelSubscription,
}: SubscriptionStatusProps) {
  if (!subscription) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Subscription
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <p className="text-muted-foreground mb-4">No active subscription</p>
            <Button onClick={onAddSubscription}>
              <Plus className="h-4 w-4 mr-2" />
              Add Subscription
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const daysUntilExpiry = getDaysUntil(subscription.endDate);
  const isExpiringSoon = daysUntilExpiry <= 7 && daysUntilExpiry > 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Active Subscription
        </CardTitle>
        <Badge variant="success">Active</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Plan</p>
            <p className="font-medium">{subscription.planName}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Start Date</p>
            <p className="font-medium">{formatDate(subscription.startDate)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">End Date</p>
            <p className="font-medium">{formatDate(subscription.endDate)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Time Remaining</p>
            <p className={`font-medium ${isExpiringSoon ? "text-destructive" : ""}`}>
              {daysUntilExpiry > 0
                ? `${daysUntilExpiry} days`
                : daysUntilExpiry === 0
                ? "Expires today"
                : "Expired"}
            </p>
          </div>
        </div>

        {isExpiringSoon && (
          <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
            This subscription is expiring soon. Consider renewing.
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button variant="outline" onClick={onAddSubscription}>
            <Plus className="h-4 w-4 mr-2" />
            Renew / Extend
          </Button>
          {onCancelSubscription && (
            <Button variant="destructive" onClick={onCancelSubscription}>
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
