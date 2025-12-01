import type {RouteRecordRaw} from 'vue-router'

// 自动导入当前目录下所有 ts 文件（排除自己）
const modules = import.meta.glob<RouteRecordRaw[]>('./*.ts', {eager: true})

const routes: RouteRecordRaw[] = []


Object.values(modules).forEach((mod) => {
    const route = (mod as any).default ?? mod

    if (Array.isArray(route)) {
        routes.push(...route)
    } else if (route && typeof route === 'object') {
        routes.push(route)
    }
})
export default routes
