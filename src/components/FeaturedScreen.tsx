"use client";
import { useEffect, useState } from "react";

const featuredGames = [
  { id: 1, img: "/images/game1.jpg" },
  { id: 2, img: "/images/game2.png" },
  { id: 3, img: "/images/game3.png" },
];

export default function FeaturedCarousel() {
  const [current, setCurrent] = useState(0);
  const length = featuredGames.length;

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % length);
    }, 3000); // 3 seconds
    return () => clearInterval(interval);
  }, [length]);

  return (
    <div className="relative w-full h-[300px] md:h-[400px] bg-gray-900 overflow-hidden rounded-xl shadow-lg">
      {featuredGames.map((game, index) => (
        <div
          key={game.id}
          className={`absolute w-full h-full transition-transform duration-700 ease-in-out ${
            index === current ? "translate-x-0" : "translate-x-full"
          }`}
          style={{ transform: `translateX(${(index - current) * 100}%)` }}
        >
          <img
            src={game.img}
            className="w-full h-full object-cover"
          />
        </div>
      ))}

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
        {featuredGames.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`w-3 h-3 rounded-full ${
              index === current ? "bg-white" : "bg-gray-500"
            }`}
          ></button>
        ))}
      </div>
    </div>
  );
}
