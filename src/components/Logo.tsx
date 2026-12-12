import { useTheme } from "./ThemeProvider";

interface LogoProps {
  className?: string;
  height?: number;
}

// Cropped wordmarks (the original square PNGs had a lot of empty canvas).
const LIGHT_LOGO_URL = "/logo-light-wordmark.png"; // dark ink, for light backgrounds
const DARK_LOGO_URL = "/logo-dark-wordmark.png"; // light ink, for dark backgrounds

export function Logo({ className = "", height = 28 }: LogoProps) {
  const { theme } = useTheme();
  const logoUrl = theme === "dark" ? DARK_LOGO_URL : LIGHT_LOGO_URL;
  const width = Math.round(height * 3);

  return (
    <img
      src={logoUrl}
      alt="Denis Řezníček"
      width={width}
      height={height}
      className={`w-auto object-contain ${className}`}
      style={{ height: `${height}px`, width: "auto" }}
      loading="eager"
      decoding="async"
    />
  );
}
