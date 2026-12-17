import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  output: "export",
  // MDX files are content (case studies), imported by pages, not routes.
  pageExtensions: ["ts", "tsx"],
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
