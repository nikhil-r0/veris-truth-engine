"use client";

import { auth, db } from "@/lib/firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";
import React, { useEffect, useState } from "react";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { LogOut, Edit3, Check, X as XIcon } from "lucide-react";

// --- SVG Icons for a cleaner look ---
const InstagramIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const TwitterIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-6 w-6"
    fill="currentColor"
    viewBox="0 0 512 512"
  >
    <path d="M389.2 48h70.6L305.6 224.2 487 464H345L233.7 318.6 106.5 464H35.8L200.7 275.5 26.8 48H172.4L272.9 180.9 389.2 48zM364.4 421.8h39.1L151.1 88h-42L364.4 421.8z" />
  </svg>
);
// --- End Icons ---

const ProfilePage = () => {
  const [user, setUser] = useState<any>(null);

  // Social media states (Logic is unchanged)
  const [instagramHandle, setInstagramHandle] = useState("");
  const [xHandle, setXHandle] = useState("");
  const [instagramHashtags, setInstagramHashtags] = useState("");
  const [xHashtags, setXHashtags] = useState("");

  // Edit mode (Logic is unchanged)
  const [isEditingSocials, setIsEditingSocials] = useState(false);
  const [originalSocials, setOriginalSocials] = useState({
    instagramHandle: "",
    xHandle: "",
    instagramHashtags: "",
    xHashtags: "",
  });

  // Authentication and data fetching (Logic is unchanged)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          const socials = {
            instagramHandle: userData.instagramHandle || "",
            xHandle: userData.xHandle || "",
            instagramHashtags: userData.instagramHashtags || "",
            xHashtags: userData.xHashtags || "",
          };
          setInstagramHandle(socials.instagramHandle);
          setXHandle(socials.xHandle);
          setInstagramHashtags(socials.instagramHashtags);
          setXHashtags(socials.xHashtags);
          setOriginalSocials(socials);
        }
      } else {
        window.location.href = "/signin";
      }
    });
    return () => unsubscribe();
  }, []);

  // Event handlers (Logic is unchanged)
  const handleSignOut = async () => {
    await signOut(auth);
    window.location.href = "/signin";
  };

  const handleSaveSocials = async () => {
    if (user) {
      try {
        const userDocRef = doc(db, "users", user.uid);
        const newSocials = { instagramHandle, xHandle, instagramHashtags, xHashtags };
        await setDoc(userDocRef, newSocials, { merge: true });
        setOriginalSocials(newSocials);
        setIsEditingSocials(false);
        alert("✅ Social media info saved!");
      } catch (error) {
        console.error("Error saving socials:", error);
        alert("❌ Failed to save socials.");
      }
    }
  };

  const handleCancelEdit = () => {
    setInstagramHandle(originalSocials.instagramHandle);
    setXHandle(originalSocials.xHandle);
    setInstagramHashtags(originalSocials.instagramHashtags);
    setXHashtags(originalSocials.xHashtags);
    setIsEditingSocials(false);
  };

  // Helper to get user initials
  const getUserInitials = (name: string) => {
    if (!name) return "?";
    const names = name.split(" ");
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name[0].toUpperCase();
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-900 via-purple-900 to-indigo-900 text-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* --- USER HEADER CARD --- */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 mt-15">
          <div className="flex items-center gap-4">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt="Profile"
                className="w-16 h-16 rounded-full object-cover border-2 border-purple-400"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-purple-500 flex items-center justify-center text-2xl font-bold border-2 border-purple-400">
                {getUserInitials(user?.displayName)}
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {user?.displayName || "Guest User"}
              </h1>
              <p className="text-gray-400">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* --- SOCIAL MEDIA CARD --- */}
        <div className="bg-white/5 backdrop-blur-xl p-6 sm:p-8 rounded-2xl shadow-2xl border border-white/10 transition-all duration-500">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Social Media Profiles</h2>
            {!isEditingSocials && (
              <button
                onClick={() => setIsEditingSocials(true)}
                className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 px-4 py-2 rounded-lg font-medium transition-all"
              >
                <Edit3 size={16} />
                Edit
              </button>
            )}
          </div>

          {isEditingSocials ? (
            // --- EDITING VIEW ---
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                {/* Instagram Inputs */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Instagram Handle</label>
                    <input
                        type="text"
                        placeholder="@username"
                        value={instagramHandle}
                        onChange={(e) => setInstagramHandle(e.target.value)}
                        className="w-full bg-gray-900/50 p-3 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">Instagram Hashtags</label>
                    <input
                        type="text"
                        placeholder="#tech, #design"
                        value={instagramHashtags}
                        onChange={(e) => setInstagramHashtags(e.target.value)}
                        className="w-full bg-gray-900/50 p-3 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    />
                </div>
                {/* X Inputs */}
                 <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">X Handle</label>
                    <input
                        type="text"
                        placeholder="@username"
                        value={xHandle}
                        onChange={(e) => setXHandle(e.target.value)}
                        className="w-full bg-gray-900/50 p-3 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    />
                </div>
                 <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-400">X Hashtags</label>
                    <input
                        type="text"
                        placeholder="#ai, #react"
                        value={xHashtags}
                        onChange={(e) => setXHashtags(e.target.value)}
                        className="w-full bg-gray-900/50 p-3 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    />
                </div>
              </div>
              <div className="mt-6 flex gap-4 border-t border-white/10 pt-6">
                <button
                  onClick={handleSaveSocials}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 px-5 py-2 rounded-lg font-semibold transition-all"
                >
                  <Check size={20}/>
                  Save Changes
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-gray-500/50 hover:bg-gray-500/80 px-5 py-2 rounded-lg font-semibold transition-all"
                >
                  <XIcon size={20}/>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            // --- DISPLAY VIEW ---
            <div className="space-y-6 animate-fade-in">
              {/* Instagram Section */}
              <div className="flex gap-4 items-start">
                  <div className="text-pink-500 mt-1"><InstagramIcon /></div>
                  <div className="w-full">
                      <h3 className="font-semibold text-lg">Instagram</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                          <div>
                              <p className="text-sm text-gray-400">Handle</p>
                              <p className="text-lg">{originalSocials.instagramHandle || "Not set"}</p>
                          </div>
                          <div>
                              <p className="text-sm text-gray-400">Hashtags to Track</p>
                              <p className="text-lg break-words">{originalSocials.instagramHashtags || "Not set"}</p>
                          </div>
                      </div>
                  </div>
              </div>

              <div className="border-t border-white/10"></div>

              {/* X / Twitter Section */}
              <div className="flex gap-4 items-start">
                  <div className="text-gray-300 mt-1"><TwitterIcon /></div>
                  <div className="w-full">
                      <h3 className="font-semibold text-lg">X (Twitter)</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                          <div>
                              <p className="text-sm text-gray-400">Handle</p>
                              <p className="text-lg">{originalSocials.xHandle || "Not set"}</p>
                          </div>
                          <div>
                              <p className="text-sm text-gray-400">Hashtags to Track</p>
                              <p className="text-lg break-words">{originalSocials.xHashtags || "Not set"}</p>
                          </div>
                      </div>
                  </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;