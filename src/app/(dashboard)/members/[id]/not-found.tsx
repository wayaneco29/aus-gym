import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UserX } from "lucide-react";

export default function MemberNotFound() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Card className="max-w-md w-full">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <UserX className="h-16 w-16 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold">Member Not Found</h2>
            <p className="text-muted-foreground">
              The member you&apos;re looking for doesn&apos;t exist or may have been removed.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Button asChild>
                <Link href="/members">View All Members</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
