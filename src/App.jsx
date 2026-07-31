import React from 'react';
import './App.css';
import { Toaster } from './components/ui/sonner';
import SaaSLayout from './layouts/SaaSLayout';
import AuthGuard from './components/AuthGuard';

function App() {
  return (
    <AuthGuard>
      <SaaSLayout />
      <Toaster />
    </AuthGuard>
  );
}

export default App;




