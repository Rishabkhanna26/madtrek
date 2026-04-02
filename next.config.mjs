// next.config.mjs
import { library } from '@fortawesome/fontawesome-svg-core';
import { faMapMarkerAlt, faPhone, faEnvelope } from '@fortawesome/free-solid-svg-icons';

library.add(faMapMarkerAlt, faPhone, faEnvelope);

const nextConfig = {
  reactStrictMode: true,

  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "",
        pathname: "/Madtrek/wp-content/uploads/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "",
        pathname: "/Madtrek/wp-content/uploads/**",
      }
    ],
  },
};

export default nextConfig;
