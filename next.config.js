/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn-icons-png.flaticon.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "randomuser.me",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "pclnvditmctgsktdzlta.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "kuzbcvvteonslmnkvvug.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        port: "",
        pathname: "/**",
      },
    ],
    domains: [
      "images.unsplash.com",
      "cdn-icons-png.flaticon.com",
      "randomuser.me",
      "pclnvditmctgsktdzlta.supabase.co",
      "kuzbcvvteonslmnkvvug.supabase.co",
      "vquprpodfggddfdslgtg.supabase.co",
      "lvmiyeudjowgtglwmodz.supabase.co",
      "lh3.googleusercontent.com",
    ],
  },
  webpack: (config) => {
    config.ignoreWarnings = [
      { module: /node_modules\/ws\/lib\/validation\.js/ },
      { module: /node_modules\/ws\/lib\/buffer-util\.js/ },
    ];
    return config;
  },
};

module.exports = nextConfig;

