import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Minahil Kamran — Portfolio",
    short_name: "Minahil Kamran",
    description:
      "Personal portfolio showcasing AI/ML engineering, generative AI, full-stack development, research, and technical leadership.",
    start_url: "/",
    display: "standalone",
    background_color: "#000A0C",
    theme_color: "#000A0C",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
