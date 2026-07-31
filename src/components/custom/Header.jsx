import React from 'react';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/react';

function Header() {
  return (
    <div className="p-3 px-5 flex justify-between shadow-md items-center bg-background">
      <Link to={'/dashboard'} className="flex items-center gap-2">
        <img src="/logo.svg" className="cursor-pointer h-8 w-auto" alt="AimnexTech Logo" />
        <span className="font-bold text-xl text-primary tracking-tight">AimnexTech</span>
      </Link>
      <Show when="signed-in">
        <div className="flex gap-3 items-center">
          <Link to={'/dashboard'}>
            <Button variant="outline">Dashboard</Button>
          </Link>
          <UserButton />
        </div>
      </Show>
      <Show when="signed-out">
        <div className="flex gap-2 items-center">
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



