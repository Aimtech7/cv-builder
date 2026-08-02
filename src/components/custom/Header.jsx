import React from 'react';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/react';
import ThemeToggle from './ThemeToggle';

function Header() {
  return (
    <div className="p-3 px-5 flex justify-between shadow-md items-center bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
      <Link to={'/dashboard'} className="flex items-center gap-2">
        <img src="/logo.svg" className="cursor-pointer h-8 w-auto" alt="AimnexTech Logo" />
        <span className="font-bold text-xl text-primary tracking-tight">AimnexTech</span>
      </Link>
      <Show when="signed-in">
        <div className="flex gap-3 items-center">
          <Link to={'/dashboard'}>
            <Button variant="outline">Dashboard</Button>
          </Link>
          <ThemeToggle />
          <UserButton />
        </div>
      </Show>
      <Show when="signed-out">
        <div className="flex gap-2 items-center">
          <ThemeToggle />
          <SignInButton mode="modal">
            <Button variant="outline">Sign In</Button>
          </SignInButton>
          <SignUpButton mode="modal">
            <Button>Get Started</Button>
          </SignUpButton>
        </div>
      </Show>
    </div>
  );
}

export default Header;



