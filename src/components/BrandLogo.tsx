interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 40, className = '' }: BrandLogoProps) {
  const uid = `ct-crest-${size}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      role="img"
      aria-label="Cradle and Trails Tours Official Logo"
      className={`shrink-0 rounded-full select-none ${className}`}
    >
      <defs>
        <path
          id={`${uid}-top`}
          d="M 38,120 A 82,82 0 1,1 202,120"
        />
        <path
          id={`${uid}-bottom`}
          d="M 36,120 A 84,84 0 0,0 204,120"
        />
      </defs>

      {/* Deep Navy Seal Background */}
      <circle cx="120" cy="120" r="118" fill="#0A1931" />
      <circle
        cx="120"
        cy="120"
        r="113"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="2.2"
      />

      {/* Concentric Gold Rings */}
      <circle
        cx="120"
        cy="120"
        r="96"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="1.8"
      />
      <circle
        cx="120"
        cy="120"
        r="70"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="2"
      />
      <circle
        cx="120"
        cy="120"
        r="64"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="1.4"
      />
      <circle
        cx="120"
        cy="120"
        r="52"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="1.6"
      />

      {/* Left & Right Laurel Leaf Wreath Accents */}
      <g stroke="#D4AF37" fill="#D4AF37" opacity="0.9">
        {[-25, -12, 0, 12, 25, 38].map((deg) => (
          <g key={`l-${deg}`} transform={`rotate(${deg} 120 120)`}>
            <ellipse cx="42" cy="120" rx="2.3" ry="5" transform="rotate(-25 42 120)" />
          </g>
        ))}
        {[-25, -12, 0, 12, 25, 38].map((deg) => (
          <g key={`r-${deg}`} transform={`rotate(${-deg} 120 120)`}>
            <ellipse cx="198" cy="120" rx="2.3" ry="5" transform="rotate(25 198 120)" />
          </g>
        ))}
      </g>

      {/* Compass Points & North Marker */}
      <text
        x="120"
        y="61"
        textAnchor="middle"
        fill="#D4AF37"
        fontSize="14"
        fontFamily="Georgia, serif"
        fontWeight="bold"
      >
        N
      </text>
      <polygon points="120,65 126,105 120,115 114,105" fill="#D4AF37" />
      <polygon points="120,175 125,138 120,130 115,138" fill="#D4AF37" opacity="0.85" />
      <polygon points="62,120 98,114 106,120 98,126" fill="#D4AF37" />
      <polygon points="178,120 142,114 134,120 142,126" fill="#D4AF37" />
      <polygon points="82,82 104,100 96,106" fill="#D4AF37" opacity="0.65" />
      <polygon points="158,82 136,100 144,106" fill="#D4AF37" opacity="0.65" />

      {/* Center Savanna Acacia Tree Silhouette */}
      <g fill="#D4AF37">
        <path d="M 86,111 C 94,97 146,97 154,111 C 141,108 130,109 120,110 C 109,109 98,108 86,111 Z" />
        <path d="M 118,110 L 116,134 C 115,137 110,139 107,140 L 131,140 C 127,139 123,137 122,134 L 121,110 Z" />
        <path d="M 118,118 L 104,110 M 121,118 L 136,110" stroke="#D4AF37" strokeWidth="2.2" strokeLinecap="round" />
      </g>

      {/* Trail Footprints Winding Upward */}
      <g fill="#D4AF37" opacity="0.92">
        <ellipse cx="101" cy="154" rx="2.6" ry="3.8" transform="rotate(-15 101 154)" />
        <ellipse cx="109" cy="148" rx="2.4" ry="3.5" transform="rotate(10 109 148)" />
        <ellipse cx="118" cy="149" rx="2.4" ry="3.5" transform="rotate(20 118 149)" />
        <ellipse cx="129" cy="144" rx="2.4" ry="3.5" transform="rotate(-18 129 144)" />
        <ellipse cx="137" cy="136" rx="2.3" ry="3.2" transform="rotate(-25 137 136)" />
      </g>

      {/* Company Name & Tagline Arcs */}
      <text
        fill="#D4AF37"
        fontSize="16"
        fontFamily="Georgia, serif"
        fontWeight="600"
        letterSpacing="2.2"
      >
        <textPath
          href={`#${uid}-top`}
          startOffset="50%"
          textAnchor="middle"
        >
          CRADLE AND TRAILS TOURS
        </textPath>
      </text>

      <text
        fill="#D4AF37"
        fontSize="11.5"
        fontFamily="Georgia, serif"
        fontStyle="italic"
        letterSpacing="0.7"
      >
        <textPath
          href={`#${uid}-bottom`}
          startOffset="50%"
          textAnchor="middle"
        >
          Discover the Cradle, Trails of Wonder
        </textPath>
      </text>
    </svg>
  );
}
