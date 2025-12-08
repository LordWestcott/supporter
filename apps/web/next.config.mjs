/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@workspace/ui", "@workspace/math", "@workspace/backend"],
}

export default nextConfig
