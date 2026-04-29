const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    port: 8080,
    proxy: {
      // 代理所有以 /api 开头的请求到后端 8081 端口
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        // 不需要 pathRewrite，保留 /api 前缀
        // pathRewrite: { '^/api': '' },  // 删除这行
        logLevel: 'debug'
      },
      // 如果有其他前缀如 /admin，也按需配置
      '/admin': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        logLevel: 'debug'
      }
    }
  }
})