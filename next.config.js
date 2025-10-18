/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
    domains: [
      'laravelpoint.com',
      'i.imgur.com',
      'via.placeholder.com',
      'i.ibb.co',
      'i.ibb.co.com',
      'cdn.pixabay.com',
      'images.unsplash.com',
      'picsum.photos',
    ],
  },
}

module.exports = nextConfig