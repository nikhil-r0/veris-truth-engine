"use client";

import React, { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import ReactSelect from "react-select";

interface AddGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  githubToken: string | null;
}

const AddGameModal: React.FC<AddGameModalProps> = ({ isOpen, onClose, user, githubToken }) => {
  const [repos, setRepos] = useState<string[]>([]);
  const [gameImage, setGameImage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    liveLink: "",
    description: "",
    repo: "",
    category:"",
  });

  const repoOptions = repos.map((repo) => ({ label: repo, value: repo }));

  useEffect(() => {
    if (githubToken) {
      fetch("https://api.github.com/user/repos", {
        headers: {
          Authorization: `token ${githubToken}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          const repoNames = data.map((repo: any) => repo.full_name);
          setRepos(repoNames);
        })
        .catch((err) => console.error("Failed to fetch repos:", err));
    }
  }, [githubToken]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      await addDoc(collection(db, "games"), {
        ...formData,
        uid: user.uid,
        author: user.displayName || user.email,
        createdAt: Timestamp.now(),
        imageBase64: gameImage || "",
      });
      onClose();
    } catch (err) {
      console.error("Failed to add game:", err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md text-black relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-3 text-xl font-bold hover:text-red-600"
        >
          &times;
        </button>

        <h2 className="text-2xl font-semibold mb-5 text-center">Add New Game</h2>

        {/* Image Upload */}
        <div className="mb-4">
          <label className="block font-medium mb-1">Game Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const reader = new FileReader();
                reader.onloadend = () => {
                  setGameImage(reader.result as string);
                };
                reader.readAsDataURL(file);
              }
            }}
            className="w-full border border-black focus:border-blue-500 focus:outline-none rounded px-3 py-2"
          />
          {gameImage && (
            <img
              src={gameImage}
              alt="Preview"
              className="mt-2 w-full h-32 object-contain rounded border"
            />
          )}
        </div>

        {/* Category */}
        <input
          type="text"
          name="category"
          placeholder="Game Category (e.g. HTML, CSS, JAVA)"
          className="w-full mb-3 p-2 border border-black focus:border-blue-500 focus:outline-none rounded"
          onChange={handleChange}
        />

        {/* Title */}
        <input
          type="text"
          name="title"
          placeholder="Game Title"
          className="w-full mb-3 p-2 border border-black focus:border-blue-500 focus:outline-none rounded"
          onChange={handleChange}
        />

        {/* Live Link */}
        <input
          type="text"
          name="liveLink"
          placeholder="Live Link"
          className="w-full mb-3 p-2 border border-black focus:border-blue-500 focus:outline-none rounded"
          onChange={handleChange}
        />

        {/* GitHub Repo */}
        <ReactSelect
          options={repoOptions}
          onChange={(selectedOption: { value: string } | null) =>
            setFormData({ ...formData, repo: selectedOption?.value || "" })
          }
          placeholder="Search & Select GitHub Repo"
          className="mb-3"
          styles={{
            control: (base: any, state: { isFocused: boolean }) => ({
              ...base,
              borderColor: state.isFocused ? "#3B82F6" : "#000",
              boxShadow: "none",
              "&:hover": {
                borderColor: state.isFocused ? "#3B82F6" : "#000",
              },
              borderWidth: "1px",
              borderRadius: "0.375rem",
              minHeight: "42px",
              paddingLeft: "2px",
            }),
            menu: (base: any) => ({
              ...base,
              zIndex: 100,
            }),
            option: (base: any, state: { isFocused: boolean }) => ({
              ...base,
              backgroundColor: state.isFocused ? "#DBEAFE" : "#fff",
              color: "#000",
              cursor: "pointer",
            }),
          }}
        />

        {/* Description */}
        <textarea
          name="description"
          placeholder="Game Description"
          className="w-full mb-4 p-2 border border-black focus:border-blue-500 focus:outline-none rounded"
          rows={3}
          onChange={handleChange}
        />

        {/* Submit */}
        <button
          onClick={handleSubmit}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
        >
          Submit Game
        </button>
      </div>
    </div>
  );
};

export default AddGameModal;