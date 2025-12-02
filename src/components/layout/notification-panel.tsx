"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { X, Clock, ArrowRight, Loader2 } from "lucide-react";

interface ExpiringNotification {
  id: string;
  memberId: string;
  memberName: string;
  planName: string;
  endDate: Date | string;
  daysUntilExpiry: number;
  urgency: "high" | "medium";
}

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const [notifications, setNotifications] = useState<ExpiringNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      const fetchNotifications = async () => {
        setIsLoading(true);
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
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
        onClick={onClose}
      />

      {/* Panel */}
      <Card className="fixed right-0 top-0 h-full w-full sm:w-96 z-50 rounded-none sm:rounded-l-lg shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Expiring Subscriptions</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="overflow-y-auto h-[calc(100%-80px)]">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : notifications.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No subscriptions expiring soon
            </p>
          ) : (
            <div className="space-y-3">
              {notifications.slice(0, 5).map((notification) => (
                <Link
                  key={notification.id}
                  href={`/members/${notification.memberId}`}
                  onClick={onClose}
                  className="block"
                >
                  <div className="p-3 rounded-lg border hover:bg-muted transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium truncate">
                        {notification.memberName}
                      </p>
                      <Badge
                        variant={
                          notification.urgency === "high"
                            ? "destructive"
                            : "secondary"
                        }
                        className="shrink-0"
                      >
                        {notification.daysUntilExpiry === 0
                          ? "Today"
                          : `${notification.daysUntilExpiry}d`}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <Clock className="h-3 w-3" />
                      <span>
                        {notification.planName} - {formatDate(notification.endDate)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}

              {notifications.length > 5 && (
                <Button
                  variant="outline"
                  className="w-full"
                  asChild
                  onClick={onClose}
                >
                  <Link href="/notifications">
                    View all {notifications.length} notifications
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
