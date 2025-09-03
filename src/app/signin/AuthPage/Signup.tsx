"use client";
import React, { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase";

export const Signup: React.FC = () => {
  const [message, setMessage] = useState("");

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name")?.toString() || "";
    const email = formData.get("email")?.toString() || "";
    const password = formData.get("password")?.toString() || "";

    if (!name) {
      setMessage("Please enter your name.");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // After creating the user, update their profile with the display name
      if (userCredential.user) {
        await updateProfile(userCredential.user, {
          displayName: name
        });
      }
      // Redirect to profile page on successful signup
      window.location.href = "/u/profile";
    } catch (error: any) {
      // Provide more user-friendly error messages
      let errorMessage = "Failed to sign up. Please try again.";
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'This email address is already in use.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'The password is too weak. Please choose a stronger password.';
      }
      setMessage(errorMessage);
    }
  };

  return (
    <form onSubmit={handleSignup} className="space-y-4">
       <div>
        <label className="text-white text-sm font-medium" htmlFor="name">Name</label>
        <input
          id="name"
          name="name"
          type="text"
          placeholder="Your Name"
          required
          className="w-full p-3 mt-1 rounded-md bg-[#1E1038] text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>

      <div>
        <label className="text-white text-sm font-medium" htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          placeholder="yourname@example.com"
          required
          className="w-full p-3 mt-1 rounded-md bg-[#1E1038] text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>
      
      <div>
        <label className="text-white text-sm font-medium" htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          placeholder="********"
          required
          className="w-full p-3 mt-1 rounded-md bg-[#1E1038] text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>

      <button
        type="submit"
        className="w-full py-3 rounded-md bg-gradient-to-r from-purple-600 to-blue-500 text-white font-semibold hover:from-purple-700 hover:to-blue-600 transition-all duration-200"
      >
        Sign Up
      </button>

      {message && <p className="text-red-500 text-sm text-center pt-2">{message}</p>}
    </form>
  );
};

