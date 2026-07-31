import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Home, ArrowLeft } from 'lucide-react';

function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center p-6 text-center space-y-4">
      <div className="text-6xl font-extrabold text-primary">404</div>
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        Page Not Found
      </h1>
      <p className="text-slate-500 max-w-md text-sm">
        The requested page does not exist or has been moved to a different route.
      </p>
      <div className="pt-4 flex gap-3">
        <Link to="/dashboard">
          <Button className="flex items-center gap-2">
            <Home className="h-4 w-4" /> Go to Dashboard
          </Button>
        </Link>
        <Link to="/">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Home Landing
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
