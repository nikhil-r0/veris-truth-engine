"use client"
import { useState } from 'react';
import { Signin } from '@/app/signin/AuthPage/Signin';
import { Signup } from '@/app/signin/AuthPage/Signup';

const AuthPage = () => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  return (
    <div className="w-full h-full bg-[#100624] flex-row items-center justify-center px-10">
      <div className="w-full">
        <h1 className="text-white text-4xl md:text-5xl font-bold font-['Poppins'] mb-6">
          {mode === 'signin' ? 'SIGN IN' : 'SIGN UP'}
        </h1>

        {mode === 'signin' ? <Signin /> : <Signup />}

        <div className="text-center text-white text-sm">
          {mode === 'signin' ? (
            <>
              Don’t have an account?{' '}
              <button className="text-purple-400 underline" onClick={() => setMode('signup')}>
                Sign Up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button className="text-purple-400 underline" onClick={() => setMode('signin')}>
                Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
