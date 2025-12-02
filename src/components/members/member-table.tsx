"use client";

import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { MemberWithSubscription } from "@/types";

interface MemberTableProps {
  members: MemberWithSubscription[];
}

function getStatusBadge(status: string) {
  switch (status) {
    case "active":
      return <Badge variant="success">Active</Badge>;
    case "expired":
      return <Badge variant="destructive">Expired</Badge>;
    case "cancelled":
      return <Badge variant="secondary">Cancelled</Badge>;
    default:
      return <Badge variant="outline">No Subscription</Badge>;
  }
}

export function MemberTable({ members }: MemberTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead className="hidden md:table-cell">Email</TableHead>
          <TableHead className="hidden sm:table-cell">Phone</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden lg:table-cell">Joined</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {members.map((member) => (
          <TableRow key={member.id} className="cursor-pointer hover:bg-muted/50">
            <TableCell>
              <Link
                href={`/members/${member.id}`}
                className="block font-medium min-h-[44px] flex items-center"
              >
                {member.fullName}
                <span className="md:hidden block text-sm text-muted-foreground">
                  {member.email}
                </span>
              </Link>
            </TableCell>
            <TableCell className="hidden md:table-cell">
              <Link href={`/members/${member.id}`}>{member.email}</Link>
            </TableCell>
            <TableCell className="hidden sm:table-cell">
              <Link href={`/members/${member.id}`}>{member.phone}</Link>
            </TableCell>
            <TableCell>
              <Link href={`/members/${member.id}`}>
                {getStatusBadge(member.subscriptionStatus)}
              </Link>
            </TableCell>
            <TableCell className="hidden lg:table-cell">
              <Link href={`/members/${member.id}`}>
                {formatDate(member.createdAt)}
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
