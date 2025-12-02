"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { Mail, Phone, MapPin, Calendar, AlertCircle, Edit } from "lucide-react";
import type { Member } from "@/types";

interface MemberProfileProps {
  member: Member;
  onEdit: () => void;
}

export function MemberProfile({ member, onEdit }: MemberProfileProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl">{member.fullName}</CardTitle>
        <Button variant="outline" size="sm" onClick={onEdit}>
          <Edit className="h-4 w-4 mr-2" />
          Edit
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{member.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Phone</p>
              <p className="font-medium">{member.phone}</p>
            </div>
          </div>

          {member.address && (
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Address</p>
                <p className="font-medium">{member.address}</p>
              </div>
            </div>
          )}

          {member.dateOfBirth && (
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Date of Birth</p>
                <p className="font-medium">{member.dateOfBirth}</p>
              </div>
            </div>
          )}

          {member.emergencyContact && (
            <div className="flex items-center gap-3 md:col-span-2">
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Emergency Contact</p>
                <p className="font-medium">{member.emergencyContact}</p>
              </div>
            </div>
          )}
        </div>

        <div className="pt-4 border-t text-sm text-muted-foreground">
          Member since {formatDate(member.createdAt)}
        </div>
      </CardContent>
    </Card>
  );
}
