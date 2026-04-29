module.exports = {
  root: true,
  env: {
    node: true,
    'vue/setup-compiler-macros': true  // 解决 defineOptions 未定义
  },
  extends: [
    'plugin:vue/vue3-essential',
    'eslint:recommended'
  ],
  rules: {
    // 关闭组件名必须多单词的规则
    'vue/multi-word-component-names': 'off',
    
    // 未使用的变量降级为警告（不中断编译）
    'no-unused-vars': 'warn',
    
    // 临时关闭未定义变量检查
    'no-undef': 'off'
  }
}