"use client"
import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation'; // For active link and redirect
import { Menu, X, Bot, LogOut } from 'lucide-react';
import { signOut } from 'firebase/auth'; // For sign out
import { auth } from '@/lib/firebase'; // Firebase auth instance

const ProfileHead = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname(); // Get current path
  const router = useRouter();

  const navLinks = [
    { name: 'Profile', href: '/u/profile' },
    { name: 'Dashboard', href: '/u/dashboard' },
  ];

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/signin'); // Redirect to signin page after sign out
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };

  return (
    <header className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur-md shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <a href="/u/dashboard" className="flex items-center space-x-2">
            <Bot className="h-8 w-8 text-indigo-600" />
            <span className="font-bold text-xl text-gray-900">Veris Truth</span>
          </a>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            {navLinks.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className={`transition-colors font-medium px-3 py-2 rounded-md ${
                  pathname === item.href
                    ? 'text-indigo-600 bg-indigo-50'
                    : 'text-gray-700 hover:text-indigo-600 hover:bg-gray-100'
                }`}
              >
                {item.name}
              </a>
            ))}
            <button
              onClick={handleSignOut}
              className="flex items-center space-x-2 text-gray-700 hover:text-red-600 transition-colors font-medium"
              aria-label="Sign out"
            >
              <LogOut className="h-5 w-5" />
              <span>Sign Out</span>
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-md hover:bg-gray-100"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t">
          <nav className="px-4 py-4 space-y-2">
            {navLinks.map((item) => (
               <a
                key={item.name}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className={`block w-full text-left py-2 transition-colors font-medium rounded-md px-3 ${
                  pathname === item.href
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {item.name}
              </a>
            ))}
             <button
              onClick={() => {
                handleSignOut();
                setIsMenuOpen(false);
              }}
              className="flex items-center space-x-2 w-full text-left py-2 text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors font-medium rounded-md px-3"
            >
              <LogOut className="h-5 w-5" />
              <span>Sign Out</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};

export default ProfileHead;
