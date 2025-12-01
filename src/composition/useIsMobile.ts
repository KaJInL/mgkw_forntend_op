// composables/useDeviceInfo.ts
import { ref, onMounted, onUnmounted } from 'vue'

const width = ref(window.innerWidth)
const height = ref(window.innerHeight)
const deviceType = ref<'mobile' | 'tablet' | 'desktop'>('desktop')
const isMobile = ref(false)
const isTablet = ref(false)
const isDesktop = ref(true)

const update = () => {
    width.value = window.innerWidth
    height.value = window.innerHeight

    if (width.value < 768) {
        deviceType.value = 'mobile'
        isMobile.value = true
        isTablet.value = false
        isDesktop.value = false
    } else if (width.value >= 768 && width.value < 1024) {
        deviceType.value = 'tablet'
        isMobile.value = false
        isTablet.value = true
        isDesktop.value = false
    } else {
        deviceType.value = 'desktop'
        isMobile.value = false
        isTablet.value = false
        isDesktop.value = true
    }
}

let initialized = false

export function useDeviceInfo() {
    if (!initialized) {
        update()
        window.addEventListener('resize', update)
        initialized = true
    }

    return {
        width,
        height,
        deviceType,
        isMobile,
        isTablet,
        isDesktop,
    }
}
