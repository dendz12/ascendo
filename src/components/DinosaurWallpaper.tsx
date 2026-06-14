import React, { useState, useEffect } from 'react';
import { DinosaurLogo } from './DinosaurLogo';

interface StaticDino {
  style: React.CSSProperties;
  sizeClass: string;
  opacityClass: string;
  factorX: number; // custom parallax factor X
  factorY: number; // custom parallax factor Y
}

export const DinosaurWallpaper: React.FC = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Use the exact original position styling matching the PDF screenshot perfectly:
  const originalDinos: StaticDino[] = [
    {
      style: { top: "5%", left: "3%", transform: "rotate(15deg)" },
      sizeClass: "w-24 sm:w-28",
      opacityClass: "opacity-[0.14]",
      factorX: -15,
      factorY: -15,
    },
    {
      style: { top: "8%", left: "36%", transform: "rotate(-5deg)" },
      sizeClass: "w-14 sm:w-16",
      opacityClass: "opacity-[0.16]",
      factorX: 25,
      factorY: 20,
    },
    {
      style: { top: "9%", right: "12%", transform: "rotate(-22deg)" },
      sizeClass: "w-32 sm:w-40",
      opacityClass: "opacity-[0.10]",
      factorX: -30,
      factorY: -10,
    },
    {
      style: { top: "30%", left: "22%", transform: "rotate(-18deg)" },
      sizeClass: "w-28 sm:w-32",
      opacityClass: "opacity-[0.18]",
      factorX: 18,
      factorY: -22,
    },
    {
      style: { top: "35%", left: "45%", transform: "rotate(10deg)" },
      sizeClass: "w-16 sm:w-20",
      opacityClass: "opacity-[0.12]",
      factorX: -10,
      factorY: 30,
    },
    {
      style: { top: "55%", right: "26%", transform: "rotate(-15deg)" },
      sizeClass: "w-28 sm:w-36",
      opacityClass: "opacity-[0.15]",
      factorX: 22,
      factorY: 22,
    },
    {
      style: { top: "60%", left: "7%", transform: "rotate(25deg)" },
      sizeClass: "w-14 sm:w-16",
      opacityClass: "opacity-[0.16]",
      factorX: -26,
      factorY: 14,
    },
    {
      style: { top: "54%", right: "8%", transform: "rotate(45deg)" },
      sizeClass: "w-12 sm:w-14",
      opacityClass: "opacity-[0.18]",
      factorX: 15,
      factorY: -15,
    },
    {
      style: { bottom: "10%", left: "25%", transform: "rotate(-28deg)" },
      sizeClass: "w-28 sm:w-32",
      opacityClass: "opacity-[0.14]",
      factorX: -20,
      factorY: -25,
    },
    {
      style: { bottom: "8%", left: "60%", transform: "rotate(12deg)" },
      sizeClass: "w-16 sm:w-18",
      opacityClass: "opacity-[0.15]",
      factorX: 24,
      factorY: 18,
    },
    {
      style: { bottom: "3%", right: "3%", transform: "rotate(-10deg)" },
      sizeClass: "w-20 sm:w-24",
      opacityClass: "opacity-[0.10]",
      factorX: -12,
      factorY: -12,
    },
  ];

  // Track mouse coordinates relative to window center
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) - 0.5;
      const y = (e.clientY / window.innerHeight) - 0.5;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
      <div className="absolute inset-0 bg-[#0e0f11]/95" /> {/* Exactly matching the deep dark PDF background */}
      
      {/* Hand-tuned Parallax T-Rex Watermarks */}
      {originalDinos.map((dino, idx) => {
        const moveX = mousePos.x * dino.factorX;
        const moveY = mousePos.y * dino.factorY;

        // Merge initial transform rotation with moving values computed dynamically
        const initialTransform = dino.style.transform || "";
        const combinedTransform = `translate(${moveX}px, ${moveY}px) ${initialTransform}`;

        return (
          <div
            key={idx}
            className={`absolute ${dino.sizeClass} ${dino.opacityClass} transition-transform duration-1000 ease-out`}
            style={{
              ...dino.style,
              transform: combinedTransform,
              filter: "brightness(0.7) contrast(1.1)",
            }}
          >
            <DinosaurLogo className="w-full h-auto" />
          </div>
        );
      })}
    </div>
  );
};
