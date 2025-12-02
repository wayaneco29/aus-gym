"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MemberTable } from "@/components/members/member-table";
import { MemberSearch } from "@/components/members/member-search";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/members/empty-state";
import { UserPlus, Loader2 } from "lucide-react";
import type { MemberWithSubscription, Pagination as PaginationType } from "@/types";

export default function MembersPage() {
  const [members, setMembers] = useState<MemberWithSubscription[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchMembers = useCallback(async (page: number, searchQuery: string) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      });
      if (searchQuery) {
        params.set("search", searchQuery);
      }

      const response = await fetch(`/api/members?${params}`);
      if (!response.ok) throw new Error("Failed to fetch");

      const data = await response.json();
      setMembers(data.data);
      setPagination(data.pagination);
    } catch (error) {
      console.error("Failed to fetch members:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers(pagination.page, search);
  }, [pagination.page, search, fetchMembers]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Members</h1>
          <p className="text-muted-foreground">
            Manage your gym members
          </p>
        </div>
        <Button asChild>
          <Link href="/members/new">
            <UserPlus className="mr-2 h-4 w-4" />
            Add Member
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
            <CardTitle>All Members</CardTitle>
            <div className="w-full sm:w-72">
              <MemberSearch value={search} onChange={handleSearch} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : members.length === 0 ? (
            <EmptyState
              title={search ? "No members found" : "No members yet"}
              description={
                search
                  ? "Try a different search term"
                  : "Get started by adding your first member"
              }
              action={
                !search && (
                  <Button asChild>
                    <Link href="/members/new">
                      <UserPlus className="mr-2 h-4 w-4" />
                      Add Member
                    </Link>
                  </Button>
                )
              }
            />
          ) : (
            <>
              <MemberTable members={members} />
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
              />
              <p className="text-center text-sm text-muted-foreground">
                Showing {members.length} of {pagination.total} members
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
