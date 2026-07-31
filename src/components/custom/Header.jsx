import React from 'react';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/react';

function Header() {
  return (
    <div className="p-3 px-5 flex justify-between shadow-md items-center bg-background">
      <Link to={'/dashboard'}>
        <img src="/logo.svg" className="cursor-pointer" width={100} height={100} alt="Logo" />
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



