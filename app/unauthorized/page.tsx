import { Button } from '@/components/ui/button';
import { Lock, LogIn } from 'lucide-react';
import Link from 'next/link';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-500/10 mb-6">
            <Lock className="w-10 h-10 text-red-500" />
          </div>
          
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Session Expired
          </h1>
          <h2 className="text-lg font-semibold text-foreground mb-2">
            Unauthorized Access
          </h2>
          <p className="text-muted-foreground mb-8">
            Your session has expired or you don&apos;t have permission to access this resource. 
            Please log in again to continue.
          </p>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-muted border border-border">
            <ul className="text-sm text-muted-foreground space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>Your authentication token may have expired</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>You may have been logged out for security reasons</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>Your account permissions may have changed</span>
              </li>
            </ul>
          </div>

          <Link href="/login" className="w-full block">
            <Button size="lg" className="w-full">
              <LogIn className="w-4 h-4 mr-2" />
              Go to Login
            </Button>
          </Link>

          <Link href="/" className="w-full block">
            <Button variant="outline" size="lg" className="w-full">
              Go Home
            </Button>
          </Link>
        </div>

        <div className="mt-8 pt-8 border-t border-border">
          <p className="text-xs text-muted-foreground text-center">
            Need help? Check your{' '}
            <a
              href="mailto:support@example.com"
              className="text-primary hover:underline"
            >
              email for login instructions
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
