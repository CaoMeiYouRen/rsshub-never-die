# rsshub-never-die

## [1.5.4](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.5.3...v1.5.4) (2026-12-18)


### 🐛 Bug 修复

* **ci:** merge 作业补充 checkout 修复 Docker Hub README 同步失败 ([fcbe12a](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/fcbe12a))

## [1.5.3](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.5.2...v1.5.3) (2026-12-11)


### 🐛 Bug 修复

* **deps:** 移除 pnpm overrides 中重复的 cross-spawn 键 ([1248d30](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/1248d30))

## [1.5.2](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.5.1...v1.5.2) (2026-12-02)


### 🐛 Bug 修复

* **app:** 降低请求体上限并禁用鉴权响应缓存 ([28e84aa](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/28e84aa))
* **error:** 生产环境隐藏内部错误详情 ([5679bc7](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/5679bc7))
* **log:** 避免访问码写入日志并防止日志注入 ([684b161](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/684b161))
* **proxy:** 拦截可执行文档类型并附加 CSP ([57d4d4b](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/57d4d4b))

## [1.5.1](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.5.0...v1.5.1) (2026-10-23)


### 🐛 Bug 修复

* **deps:** 修复依赖树中的高危漏洞版本 ([fa558e2](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/fa558e2))
* **types:** 修复 TypeScript 6 下的类型检查错误 ([47f3f57](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/47f3f57))

# [1.5.0](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.4.2...v1.5.0) (2026-10-22)


### ✨ 新功能

* **docker:** 运行时基线切换到官方 Node 24.22.1 镜像 ([1453131](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/1453131))
* **proxy:** 出站请求增加重定向校验、响应体上限与超时 ([2b45c1a](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/2b45c1a))
* 将 Node.js 版本要求提升到 >=22.23.4 ([d2b71cd](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/d2b71cd))

## [1.4.2](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.4.1...v1.4.2) (2026-06-21)


### 🐛 Bug 修复

* **deps:** add overrides for high-severity transitive deps ([846dc8d](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/846dc8d)), closes [hi#severity](https://github.com/hi/issues/severity)

## [1.4.1](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.4.0...v1.4.1) (2026-06-21)


### 🐛 Bug 修复

* **vercel:** 重构请求和响应处理逻辑 ([641a409](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/641a409))

# [1.4.0](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.3.1...v1.4.0) (2026-04-02)


### ✨ 新功能

* **auth:** 更新认证逻辑和相关函数 ([b046b43](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/b046b43))

## [1.3.1](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.3.0...v1.3.1) (2026-03-03)


### 🐛 Bug 修复

* 更新错误处理中状态码的类型，确保返回正确的响应状态 ([33fe1b4](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/33fe1b4))
* 移除 NodeConfig 中的 priority 和 backup 属性，简化节点配置逻辑 ([a4b60de](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/a4b60de))

# [1.3.0](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.2.1...v1.3.0) (2026-03-03)


### ✨ 新功能

* 优化实例选择逻辑（必选、备用、权重） ([56b5b71](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/56b5b71))


### 🐛 Bug 修复

* cap poolNodes to MAX_NODE_NUM and guard quickresponse empty pool ([122543e](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/122543e))
* update src/routes/index.ts ([1c329e9](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/1c329e9))

## [1.2.1](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.2.0...v1.2.1) (2025-02-10)


### 🐛 Bug 修复

* 增强错误处理逻辑，针对非首页返回 HTML 内容的情况抛出 HTTP 异常 ([30ac261](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/30ac261))

# [1.2.0](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.1.1...v1.2.0) (2024-12-06)


### ✨ 新功能

* 添加最大实例节点数配置；更新文档以包含最大实例节点数配置；优化节点选择逻辑以支持最大节点数配置 ([a5b2393](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/a5b2393))

## [1.1.1](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.1.0...v1.1.1) (2024-11-16)


### 🐛 Bug 修复

* 修复 outputDirectory 路径错误 ([f2c5a3a](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/f2c5a3a))

# [1.1.0](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.0.2...v1.1.0) (2024-11-02)


### ✨ 新功能

* 新增 运行模式 配置。支持 负载均衡、自动容灾、快速响应等三种模式 ([1604bff](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/1604bff))

## [1.0.2](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.0.1...v1.0.2) (2024-10-25)


### 🐛 Bug 修复

* 增加 authCode 验证逻辑；修复部分情况下摇树优化错误的问题 ([004e4ff](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/004e4ff))

## [1.0.1](https://github.com/CaoMeiYouRen/rsshub-never-die/compare/v1.0.0...v1.0.1) (2024-10-24)


### 🐛 Bug 修复

* 增加 AUTH_KEY 配置；修复 fetch 未抛出异常的问题；更新文档 ([84fdfda](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/84fdfda))

# 1.0.0 (2024-10-24)


### ♻ 代码重构

* 增加 Vercel/Cloudflare 兼容性测试；移除部分未使用依赖；升级最低 Node.js 版本要求 ([c4ec385](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/c4ec385))


### ✨ 新功能

* 初步实现负载均衡功能 ([0ec79a2](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/0ec79a2))
* 新增 缓存配置 ([0e3e244](https://github.com/CaoMeiYouRen/rsshub-never-die/commit/0e3e244))
