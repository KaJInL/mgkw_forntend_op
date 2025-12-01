import type {RouteRecordRaw} from "vue-router";
import ManagementLayout from "@/views/layouts/management-layout/index.vue";

const managementRoutes: RouteRecordRaw = {
    path: '/management',
    component: ManagementLayout,
    children: [
        {
            path: '',
            redirect: {name: 'ManagementHomePage'}
        },
        {
            path: 'homePage',
            name: 'ManagementHomePage',
            component: () => import('@/views/pages/management/home-page/index.vue'),
        },
        {
            path: 'series',
            name: 'Index',
            component: () => import('@/views/pages/management/series/index.vue'),
        },
        {
            path: 'product',
            name: 'ManagementProduct',
            component: () => import('@/views/pages/management/product/index.vue'),
        },
        {
            path: 'product/upload',
            name: 'ManagementProductUpload',
            component: () => import('@/views/pages/management/product/upload/index.vue'),
        },
        {
            path: 'design',
            name: 'ManagementDesign',
            component: () => import('@/views/pages/management/design/index.vue'),
        },
        {
            path: 'design-list/upload',
            name: 'ManagementDesignUpload',
            component: () => import('@/views/pages/management/design/upload/index.vue'),
        }
    ],
}

export default managementRoutes