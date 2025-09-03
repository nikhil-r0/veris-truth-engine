import React from "react";
import AuthPage from "@/app/signin/AuthPage/AuthPage";
import Image from 'next/image'


const SignInPage: React.FC = () => {
  return (
    <div className="flex h-screen w-full overflow-hidden font-sans">
      {/* Left Side - Background Image */}
      <div className="w-full h-full relative hidden md:block">
        <img
          src="/bg.jpeg"
          alt="Background"
          className="w-full h-full object-contain object-bottom"
        />
        
        <div className="absolute top-20 left-30">
          <h2 className="text-white text-3xl md:text-5xl font-bold uppercase leading-tight drop-shadow-lg">
            SIGN IN TO <br />
            <span className="text-purple-400">VERIFY THE TRUTH</span>
          </h2>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full md:w-1/2 h-full bg-[#100624] flex items-center justify-center px-6 sm:px-10">
        <div className="w-full max-w-md bg-[#1c0f38] p-8 rounded-2xl shadow-2xl">
          {/* Auth Form Component */}
          <AuthPage />

          {/* Divider */}
          <div className="border-t border-[#717171] my-6" />

          {/* Terms */}
          <p className="text-gray-300 text-xs text-center">
            By registering, you agree to our{" "}
            <a href="#" className="text-purple-400 hover:text-purple-300 underline transition-colors">
              Terms and Conditions
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignInPage;
