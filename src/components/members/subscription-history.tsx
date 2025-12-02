"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { History } from "lucide-react";
import type { SubscriptionWithPlan } from "@/types";

interface SubscriptionHistoryProps {
  subscriptions: SubscriptionWithPlan[];
}

export function SubscriptionHistory({ subscriptions }: SubscriptionHistoryProps) {
  if (subscriptions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <History className="h-5 w-5" />
            Subscription History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-6">
            No subscription history
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <History className="h-5 w-5" />
          Subscription History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {subscriptions.map((subscription) => (
            <div
              key={subscription.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg gap-2"
            >
              <div className="space-y-1">
                <p className="font-medium">{subscription.planName}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(subscription.startDate)} - {formatDate(subscription.endDate)}
                </p>
              </div>
              <Badge
                variant={subscription.status === "expired" ? "secondary" : "destructive"}
              >
                {subscription.status === "expired" ? "Expired" : "Cancelled"}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
