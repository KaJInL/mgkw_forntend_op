import type { RouteRecordRaw } from "vue-router";
import SiteLayout from "../../../views/layouts/site-layout/index.vue";

const defaultRoutes: RouteRecordRaw[] = [
    {
        path: '/',
        component: SiteLayout,
        children: [
            {
                path: '',
                redirect: 'home'
            },
            {
                path: 'home',
                name: 'Home',
                component: () => import('@/views/pages/web-site/home/index.vue'),
            },
            {
                path: 'color',
                name: 'Color',
                component: () => import('@/views/pages/web-site/color/index.vue')
            },
            {
                path: 'series',
                name: 'Series',
                component: () => import('@/views/pages/web-site/series/index.vue')
            },
            {
                path: 'product/:id',
                name: 'ProductDetail',
                component: () => import('@/views/pages/web-site/product-detail/index.vue'),
                props: true
            },
            {
                path: 'designerPortfolio',
                name: 'DesignerPortfolio',
                component: () => import('@/views/pages/web-site/design-list/index.vue')
            },
            {
                path: 'design/:id',
                name: 'DesignDetail',
                component: () => import('@/views/pages/web-site/design-detail/index.vue'),
                props: true
            },
            {
                path: 'purchase',
                name: 'Purchase',
                component: () => import('@/views/pages/web-site/purchase/index.vue')
            },
            {
                path: 'product-list',
                name: 'ProductList',
                component: () => import('@/views/pages/web-site/product-list/index.vue')
            }
        ],
    }
]
export default defaultRoutes