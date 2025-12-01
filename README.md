# MGKW Frontend

美工开物前端应用 - 基于 Vue 3 + TypeScript + Vite 的现代化 Web 应用

## 项目简介

MGKW Frontend 是一个功能完整的前端应用，提供产品展示、设计作品浏览、后台管理等功能。采用最新的前端技术栈构建，具有优秀的用户体验和性能表现。

## 技术栈

- **框架**: Vue 3.5+ (Composition API)
- **构建工具**: Vite 7.0+
- **语言**: TypeScript 5.8+
- **UI 框架**: Ant Design Vue 4.2+
- **状态管理**: Pinia 3.0+
- **路由**: Vue Router 4.5+
- **国际化**: Vue I18n 9
- **样式**: Tailwind CSS 3.3+
- **富文本编辑器**: wangEditor 5.1+
- **3D 渲染**: Three.js 0.179+
- **HTTP 客户端**: Axios 1.10+
- **包管理器**: Yarn 4.9+

## 主要功能

### 用户端
- 🏠 首页展示与导航
- 📦 产品浏览与详情
- 🎨 设计作品展示
- 🛒 产品购买流程
- 🌐 多语言支持 (中文/英文/法文)
- 📱 响应式设计
- 🎪 3D 模型预览

### 管理端
- 🔐 管理员登录
- 📊 首页配置管理
- 🏷️ 产品系列管理
- 📦 产品管理 (CRUD)
- 🎨 设计作品管理
- 📤 文件上传管理
- 🖼️ 富文本编辑

## 环境要求

- Node.js >= 20.0
- Yarn >= 4.9 (或其他包管理器)

## 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd mgkw-frontend
```

### 2. 安装依赖

本项目使用 Yarn 4.9+ 作为包管理器：

```bash
# 启用 Corepack (Node.js 内置)
corepack enable

# 安装依赖
yarn install
```

如果使用其他包管理器：

```bash
# 使用 npm
npm install

# 使用 pnpm
pnpm install
```

### 3. 配置环境变量

复制环境变量模板：

```bash
cp .env.example .env.development
cp .env.example .env.production
```

编辑 `.env.development` 和 `.env.production`，填入实际配置：

```env
# 后端 API 地址
VITE_API_BASE_URL=http://localhost:5001/mgkw

# API 应用密钥
VITE_API_APP_KEY=your_app_key_here

# 路由基础路径
VITE_ROUTE_BASE_URL=/
```

### 4. 启动开发服务器

```bash
yarn dev
```

应用将在 http://localhost:5173 启动（默认端口）。

### 5. 构建生产版本

```bash
# 构建生产版本
yarn build

# 预览生产构建
yarn preview
```

构建产物将生成在 `dist/` 目录。

## 项目结构

```
mgkw-frontend/
├── public/                  # 静态资源
├── src/
│   ├── App.vue             # 根组件
│   ├── main.ts             # 应用入口
│   ├── assets/             # 资源文件
│   ├── common/             # 公共模块
│   │   ├── apis/           # API 接口
│   │   │   ├── base/       # 基础接口定义
│   │   │   ├── management/ # 管理端 API
│   │   │   └── web-site/   # Web 端 API
│   │   ├── constants/      # 常量定义
│   │   └── helper/         # 辅助工具
│   ├── components/         # 公共组件
│   │   └── common/         # 通用组件
│   ├── composition/        # 组合式函数
│   ├── locales/            # 国际化文件
│   │   ├── zh-CN.ts        # 简体中文
│   │   ├── en-US.ts        # 英文
│   │   └── fr-FR.ts        # 法文
│   ├── plugin/             # 插件配置
│   │   ├── axios/          # Axios 配置
│   │   ├── i18n/           # 国际化配置
│   │   ├── pinia/          # 状态管理
│   │   ├── router/         # 路由配置
│   │   └── tailwindcss/    # Tailwind 配置
│   ├── store/              # Pinia 状态
│   ├── styles/             # 全局样式
│   └── views/              # 页面视图
│       ├── layouts/        # 布局组件
│       │   ├── management-layout/  # 管理端布局
│       │   ├── site-layout/        # Web 端布局
│       │   └── splash-layout/      # 启动页布局
│       └── pages/          # 页面组件
│           ├── management/ # 管理端页面
│           │   ├── design/      # 设计管理
│           │   ├── home-page/   # 首页配置
│           │   ├── product/     # 产品管理
│           │   └── series/      # 系列管理
│           ├── splash/     # 启动页
│           └── web-site/   # Web 端页面
│               ├── home/        # 首页
│               ├── color/       # 颜色页
│               ├── design-list/ # 设计列表
│               ├── design-detail/ # 设计详情
│               ├── product-list/  # 产品列表
│               ├── product-detail/ # 产品详情
│               ├── purchase/    # 购买页
│               └── series/      # 系列页
├── types/                  # 类型定义
├── vite/                   # Vite 配置模块
├── .env.example            # 环境变量示例
├── vite.config.ts          # Vite 配置
├── tsconfig.json           # TypeScript 配置
├── tailwind.config.js      # Tailwind 配置
├── postcss.config.js       # PostCSS 配置
└── package.json            # 项目配置
```

## 开发指南

### 路由结构

应用包含三个主要路由模块：

1. **启动页** (`/splash`)
   - 应用欢迎页面

2. **Web 端** (`/`)
   - `/`: 首页
   - `/home`: 主页
   - `/series`: 产品系列
   - `/product-list`: 产品列表
   - `/product-detail/:id`: 产品详情
   - `/design-list`: 设计列表
   - `/design-detail/:id`: 设计详情
   - `/purchase`: 购买页面
   - `/color`: 颜色页面

3. **管理端** (`/management`)
   - `/management/home-page`: 首页配置
   - `/management/series`: 系列管理
   - `/management/product`: 产品管理
   - `/management/product/upload`: 产品上传
   - `/management/design`: 设计管理
   - `/management/design/upload`: 设计上传

### API 接口

API 接口统一在 `src/common/apis/` 目录管理：

```typescript
import { managementProductApi } from '@/common/apis/management/managementProductApi'

// 使用 API
const result = await managementProductApi.getProductList({ page: 1, pageSize: 10 })
```

### 状态管理

使用 Pinia 进行状态管理：

```typescript
import { useI18nStore } from '@/store/i18nStore'

// 在组件中使用
const i18nStore = useI18nStore()
i18nStore.setLocale('en-US')
```

### 国际化

支持三种语言：中文、英文、法文

```vue
<template>
  <div>{{ t('common.welcome') }}</div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>
```

添加新的翻译：

1. 在 `src/locales/zh-CN.ts` 中添加中文
2. 在 `src/locales/en-US.ts` 中添加英文
3. 在 `src/locales/fr-FR.ts` 中添加法文

### 样式开发

项目使用 Tailwind CSS，支持原子化 CSS 类：

```vue
<template>
  <div class="flex items-center justify-center p-4 bg-white rounded-lg shadow-md">
    <span class="text-lg font-bold text-gray-800">Hello World</span>
  </div>
</template>
```

自定义样式配置在 `tailwind.config.js`。

### 组件开发

推荐使用 Composition API + TypeScript：

```vue
<template>
  <div class="my-component">
    <h1>{{ title }}</h1>
    <button @click="handleClick">Click Me</button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Props {
  title: string
}

const props = defineProps<Props>()
const count = ref(0)

const handleClick = () => {
  count.value++
}
</script>

<style scoped lang="scss">
.my-component {
  /* 组件样式 */
}
</style>
```

### 类型定义

在 `types/` 目录下定义全局类型：

```typescript
// types/product.d.ts
export interface Product {
  id: number
  name: string
  price: number
  // ...
}
```

## 构建和部署

### 开发构建

```bash
yarn dev
```

### 生产构建

```bash
yarn build
```

### 预览构建

```bash
yarn preview
```

### 部署到静态服务器

构建完成后，将 `dist/` 目录的内容上传到您的 Web 服务器。

#### Nginx 配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    root /path/to/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # 如果使用子路径部署，如 /mgkw
    location /mgkw/ {
        alias /path/to/dist/;
        try_files $uri $uri/ /mgkw/index.html;
    }
}
```

## 环境变量说明

| 变量 | 说明 | 示例 |
|------|------|------|
| `VITE_API_BASE_URL` | 后端 API 地址 | `http://localhost:5001/mgkw` |
| `VITE_API_APP_KEY` | API 应用密钥 | `your_app_key_here` |
| `VITE_ROUTE_BASE_URL` | 路由基础路径 | `/` 或 `/mgkw` |

## 常见问题

### Q: 如何更改默认端口？

在 `package.json` 中修改 dev 脚本：

```json
{
  "scripts": {
    "dev": "vite --port 3000"
  }
}
```

### Q: 如何解决跨域问题？

在 `vite.config.ts` 中配置代理：

```typescript
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      }
    }
  }
})
```

### Q: 如何添加新的 Ant Design Vue 组件？

项目已配置自动导入，直接使用即可：

```vue
<template>
  <a-button type="primary">Button</a-button>
</template>
```

### Q: Three.js 模型加载失败？

确保模型文件放在 `public/` 目录下，并使用正确的路径访问。

## 性能优化

- ✅ 路由懒加载
- ✅ 组件自动导入
- ✅ 图片懒加载
- ✅ 生产环境代码分割
- ✅ CSS 按需导入
- ✅ Tree Shaking

## 浏览器兼容性

- Chrome >= 90
- Firefox >= 88
- Safari >= 14
- Edge >= 90

## 许可证

[请根据实际情况填写许可证信息]

## 贡献

欢迎提交 Issue 和 Pull Request！

### 开发流程

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 联系方式

[请根据实际情况填写联系方式]

