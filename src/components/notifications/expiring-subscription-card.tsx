"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { Clock, ArrowRight } from "lucide-react";

interface ExpiringSubscription {
  id: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  planName: string;
  endDate: Date | string;
  daysUntilExpiry: number;
  urgency: "high" | "medium";
}

interface ExpiringSubscriptionCardProps {
  notification: ExpiringSubscription;
}

export function ExpiringSubscriptionCard({
  notification,
}: ExpiringSubscriptionCardProps) {
  const isUrgent = notification.urgency === "high";

  return (
    <Card className={isUrgent ? "border-destructive" : ""}>
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <p className="font-medium">{notification.memberName}</p>
              <Badge variant={isUrgent ? "destructive" : "secondary"}>
                {notification.daysUntilExpiry === 0
                  ? "Expires today"
                  : notification.daysUntilExpiry === 1
                  ? "1 day left"
                  : `${notification.daysUntilExpiry} days left`}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {notification.memberEmail}
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>
                {notification.planName} expires {formatDate(notification.endDate)}
              </span>
            </div>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/members/${notification.memberId}`}>
              View Member
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
