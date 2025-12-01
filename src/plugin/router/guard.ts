import type { Router } from 'vue-router'

/**
 * 路由守卫配置
 * @param router 路由对象
 */
export function setupRouterGuard(router: Router) {
    router.beforeEach((to, from, next) => {
        next();
    });
}
