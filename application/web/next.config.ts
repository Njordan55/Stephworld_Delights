import {catalogConfig} from './src/content/config.mjs';
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();
const IP_connect = "10.67.76.95";
const mediaOrigin = catalogConfig(process.env)?.origin;
const nextConfig: NextConfig = {
    images: {remotePatterns: mediaOrigin ? [new URL('/storage/v1/object/public/catalog/assets/**', mediaOrigin)] : []},
    allowedDevOrigins: ["JordanMac.local",IP_connect],
};

export default withNextIntl(nextConfig);
