import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The repo sits beside the other RoundTutor projects under a shared parent,
  // so Turbopack has to be told where this app's root is or it walks up to the
  // home directory looking for a lockfile.
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
