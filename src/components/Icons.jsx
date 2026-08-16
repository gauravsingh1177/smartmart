import React from "react";

const iconProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const Svg = ({ children }) => (
  <svg {...iconProps} aria-hidden="true">
    {children}
  </svg>
);

export const navbarTabIcons = {
  all: (
    <Svg>
      <path d="M6 7h12l-1.5 10H7.5L6 7z" />
      <path d="M9 7V5.5a3 3 0 0 1 6 0V7" />
      <path d="M7.5 17h9" />
    </Svg>
  ),
  cafe: (
    <Svg>
      <path d="M8 8h8v5a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V8z" />
      <path d="M8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3" />
      <path d="M16 10h2a2 2 0 0 1 0 4h-2" />
    </Svg>
  ),
  home: (
    <Svg>
      <path d="M3 12l9-8 9 8" />
      <path d="M9 21V12h6v9" />
    </Svg>
  ),
  toys: (
    <Svg>
      <path d="M8 7a2 2 0 0 1 4 0" />
      <path d="M12 7a2 2 0 0 1 4 0" />
      <path d="M7 12c0 2 1 4 5 4s5-2 5-4" />
      <path d="M9 12v4" />
      <path d="M15 12v4" />
    </Svg>
  ),
  fresh: (
    <Svg>
      <path d="M6 12c0-4 4-8 8-8" />
      <path d="M14 4c0 4 4 4 4 8a8 8 0 0 1-8 8" />
      <path d="M12 4c0 3.5-2 5.5-4 7" />
    </Svg>
  ),
  electronics: (
    <Svg>
      <path d="M5 13v-3a7 7 0 0 1 14 0v3" />
      <path d="M9 20H7a3 3 0 0 1-3-3v-4" />
      <path d="M15 20h2a3 3 0 0 0 3-3v-4" />
    </Svg>
  ),
  mobiles: (
    <Svg>
      <rect x="8" y="3" width="8" height="18" rx="2" />
      <path d="M12 19h.01" />
    </Svg>
  ),
  beauty: (
    <Svg>
      <path d="M8 2h8l-1 10H9L8 2z" />
      <path d="M9 12h6" />
      <path d="M14 16l2 4" />
      <path d="M10 16l-2 4" />
    </Svg>
  ),
  fashion: (
    <Svg>
      <path d="M8 3l2 3h4l2-3" />
      <path d="M7 6h10v3l-1 10H8L7 9V6z" />
      <path d="M12 9v3" />
    </Svg>
  ),
};

export const navbarActionIcons = {
  location: (
    <Svg>
      <path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z" />
      <circle cx="12" cy="9" r="2.5" />
    </Svg>
  ),
  search: (
    <Svg>
      <circle cx="11" cy="11" r="6" />
      <path d="M16.5 16.5L20 20" />
    </Svg>
  ),
  offers: (
    <Svg>
      <path d="M4 7V5a2 2 0 0 1 2-2h3" />
      <path d="M20 7v2a2 2 0 0 1-2 2h-3" />
      <path d="M20 7L12 15l-4-4L4 15" />
      <circle cx="8" cy="8" r="1" />
    </Svg>
  ),
  categories: (
    <Svg>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </Svg>
  ),
  login: (
    <Svg>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
    </Svg>
  ),
  cart: (
    <Svg>
      <path d="M6 6h15l-1.5 9H8.5L6 6z" />
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
    </Svg>
  ),
};
