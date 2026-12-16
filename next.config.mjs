/** @type {import('next').NextConfig} */
const nextConfig = {
  // Astryx 的 npm 包是 ESM，让 Next 转译它们
  transpilePackages: [
    '@astryxdesign/core',
    '@astryxdesign/theme-neutral',
    '@astryxdesign/theme-butter',
    '@astryxdesign/theme-chocolate',
    '@astryxdesign/theme-matcha',
    '@astryxdesign/theme-stone',
    '@astryxdesign/theme-gothic',
    '@astryxdesign/theme-y2k',
  ],
  // 只在服务端使用的原生/二进制依赖，保持外部引用（不打包进客户端或 webpack chunk）
  serverExternalPackages: ['mysql2', '@imgly/background-removal-node', 'onnxruntime-node', 'sharp'],
  // 隐藏入口：通过 /holo-card-studio 直接访问 2.5D 闪卡定制工作台，不在站点导航展示
  async rewrites() {
    return [
      {
        source: '/holo-card-studio',
        destination: '/holo-card-studio/index.html',
      },
    ]
  },
}

export default nextConfig
