// src/app/u/layout.tsx
"use client";

import React, { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import ProfileHead from '@/components/profilehead';
import ClientOnly from '@/components/ClientOnly';

const AuthenticatedLayout = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // If auth is not loaded yet, wait. If it is loaded and user is not authenticated, redirect.
    if (isAuthenticated === false) {
      router.push('/signin');
    }
  }, [isAuthenticated, router]);

  // While checking auth, you can show a loader or nothing
  if (isAuthenticated === null || !isAuthenticated) {
    return <div>Loading...</div>; // Or a proper loading spinner
  }

  // If authenticated, show the layout
  return (
    <div>
      <ProfileHead />
      <main>{children}</main>
    </div>
  );
};


export default function ULayout({ children }: { children: React.ReactNode }) {
    return (
        <ClientOnly>
            <AuthenticatedLayout>{children}</AuthenticatedLayout>
        </ClientOnly>
    )
}