import { networkInterfaces } from 'node:os';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  devIndicators: false,
};

export default function configure(phase) {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return nextConfig;
  const addresses = Object.values(networkInterfaces()).flat().filter(address => address && !address.internal && address.family === 'IPv4');
  return { ...nextConfig, allowedDevOrigins: addresses.map(address => address.address) };
}
