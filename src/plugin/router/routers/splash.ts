import type {RouteRecordRaw} from "vue-router";
import SplashLayout from "@/views/layouts/splash-layout/index.vue";

/**
 * 开屏页面路由配置
 * 独立的开屏页面，使用专用布局
 */
const splashRoutes: RouteRecordRaw = {
    path: '/splash',
    component: SplashLayout,
    children: [
        {
            path: '',
            name: 'Splash',
            component: () => import('@/views/pages/splash/index.vue'),
        }
    ],
}

export default splashRoutes

