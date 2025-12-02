"use client";

import { useEffect, useState } from "react";
import { ExpiringSubscriptionCard } from "@/components/notifications/expiring-subscription-card";
import { Card, CardContent } from "@/components/ui/card";
import { Bell, Loader2 } from "lucide-react";

interface ExpiringNotification {
  id: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  planName: string;
  endDate: Date | string;
  daysUntilExpiry: number;
  urgency: "high" | "medium";
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<ExpiringNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await fetch("/api/notifications/expiring");
        if (response.ok) {
          const data = await response.json();
          setNotifications(data.notifications);
        }
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Notifications</h1>
        <p className="text-muted-foreground">
          Subscriptions expiring within the next 7 days
        </p>
      </div>

      {notifications.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center space-y-4">
              <Bell className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <p className="text-lg font-medium">All caught up!</p>
                <p className="text-muted-foreground">
                  No subscriptions are expiring in the next 7 days.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {notifications.length} subscription{notifications.length !== 1 ? "s" : ""} expiring soon
          </p>
          {notifications.map((notification) => (
            <ExpiringSubscriptionCard
              key={notification.id}
              notification={notification}
            />
          ))}
        </div>
      )}
    </div>
  );
}
