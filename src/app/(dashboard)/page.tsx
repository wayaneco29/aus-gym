"use client";

import { useEffect, useState } from "react";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { MembershipTrend } from "@/components/charts/membership-trend";
import { SubscriptionDistribution } from "@/components/charts/subscription-distribution";
import { Loader2 } from "lucide-react";

interface DashboardStats {
  totalMembers: number;
  activeSubscriptions: number;
  expiringSoon: number;
  newMembersThisMonth: number;
}

interface TrendData {
  month: string;
  newMembers: number;
}

interface DistributionData {
  name: string;
  value: number;
  color: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const [distributionData, setDistributionData] = useState<DistributionData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, trendRes, distributionRes] = await Promise.all([
          fetch("/api/dashboard/stats"),
          fetch("/api/dashboard/membership-trend"),
          fetch("/api/dashboard/subscription-distribution"),
        ]);

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }

        if (trendRes.ok) {
          const trend = await trendRes.json();
          setTrendData(trend);
        }

        if (distributionRes.ok) {
          const distribution = await distributionRes.json();
          setDistributionData(distribution);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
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
        <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome to Gym Admin. View your gym statistics at a glance.
        </p>
      </div>

      {stats && <StatsCards stats={stats} />}

      <div className="grid gap-4 md:grid-cols-2">
        <MembershipTrend data={trendData} />
        <SubscriptionDistribution data={distributionData} />
      </div>
    </div>
  );
}
