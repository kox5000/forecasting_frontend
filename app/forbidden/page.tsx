'use client';

import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Home, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ForbiddenPage() {
  const { user, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-linear-to-br from-background via-background to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-orange-500/10 mb-6">
            <ShieldAlert className="w-10 h-10 text-orange-500" />
          </div>

          <h1 className="text-3xl font-bold text-foreground mb-2">Access Denied</h1>
          <h2 className="text-lg font-semibold text-foreground mb-2">403 - Forbidden</h2>
          <p className="text-muted-foreground mb-4">
            You don&apos;t have permission to access this resource.
          </p>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Checking your access status...</p>
          ) : user ? (
            <div className="rounded-lg bg-muted px-4 py-3 border border-border text-left">
              <p className="text-sm text-muted-foreground mb-1">Signed in as</p>
              <p className="font-semibold text-foreground">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              You are not signed in or your session has expired. Please log in and try again.
            </p>
          )}
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-muted border border-border">
            <p className="text-sm font-semibold text-foreground mb-2">Why am I seeing this?</p>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>Your account does not have permission for this section.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>The feature may require a higher role or subscription level.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>Access may have been temporarily revoked.</span>
              </li>
            </ul>
          </div>

          <Link href="/dashboard" className="w-full block">
            <Button size="lg" className="w-full">
              <Home className="w-4 h-4 mr-2" />
              Go to Dashboard
            </Button>
          </Link>

          <Link href="/login" className="w-full block">
            <Button variant="outline" size="lg" className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Sign In Again
            </Button>
          </Link>
        </div>

        <div className="mt-8 pt-8 border-t border-border">
          <p className="text-xs text-muted-foreground text-center">
            Need access? Contact{' '}
            <a href="mailto:admin@example.com" className="text-primary hover:underline">
              your administrator
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
