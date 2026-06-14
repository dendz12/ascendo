import React from 'react';
// @ts-ignore
import dinosaurLogoImg from '../assets/images/original_dino_logo_1781349887632.jpg';

interface DinosaurLogoProps {
  className?: string;
}

export const DinosaurLogo: React.FC<DinosaurLogoProps> = ({ className = "w-10 h-10" }) => {
  return (
    <>
      {/* Dynamic chroma-key SVG filter to remove the white background of the JPEG */}
      <svg width="0" height="0" className="absolute pointer-events-none" style={{ width: 0, height: 0 }}>
        <defs>
          <filter id="remove-white" colorInterpolationFilters="sRGB">
            <feColorMatrix 
              type="matrix" 
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      -1.5 -1.5 -1.5 4.5 0" 
            />
          </filter>
        </defs>
      </svg>
      <img 
        src={dinosaurLogoImg} 
        alt="Ascendo Dinosaur Logo" 
        className={`${className} object-contain`} 
        style={{ 
          filter: "url(#remove-white)" 
        }}
        referrerPolicy="no-referrer"
      />
    </>
  );
};
