import React from 'react';

export const VidexLogoSymbol: React.FC<{ 
  className?: string; 
  size?: number;
  borderColor?: string;
  strokeWidth?: number | string;
  borderInset?: number;
}> = ({ 
  className = "w-10 h-10 shrink-0",
  size = 40,
  borderColor = "#000000",
  strokeWidth = "1.6",
  borderInset = 8
}) => {
  const innerSize = 100 - borderInset * 2;
  const innerRadius = Math.round(22 - borderInset * 0.9);
  const strokeOffset = borderInset / 3.2;
  const strokeSize = 100 - strokeOffset * 2;
  const strokeRadius = 22 - strokeOffset;

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id="logoDropShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* Outer Foundation Background */}
      <rect 
        width="100" 
        height="100" 
        rx="22" 
        fill="transparent"
      />

      {/* Dynamic Color Outline / Border Stroke Frame */}
      <rect 
        x={strokeOffset} 
        y={strokeOffset} 
        width={strokeSize} 
        height={strokeSize} 
        rx={strokeRadius} 
        fill="none" 
        stroke={borderColor} 
        strokeWidth={strokeWidth} 
        strokeOpacity="0.7"
      />

      {/* Inner Badge Box */}
      <rect 
        x={borderInset}
        y={borderInset}
        width={innerSize} 
        height={innerSize} 
        rx={innerRadius} 
        className="fill-[#00008B] dark:fill-[#3b5bdb] transition-colors duration-200"
        fill="#00008B"
      />

      {/* Crisp White Play Triangle Symbol */}
      <polygon 
        points="38,28 74,50 38,72" 
        fill="#FFFFFF" 
        filter="url(#logoDropShadow)"
      />
    </svg>
  );
};
