import {defineStore} from 'pinia'
import {ref, computed} from 'vue'
import type {ISeriesItem} from '@/common/apis/management/managementProductApi'
import managementProductApi from '@/common/apis/management/managementProductApi'

export const useManagementSeriesStore = defineStore('managementSeries', () => {
    // 状态
    const seriesList = ref<ISeriesItem[]>([])
    const loading = ref(false)
    const selectedSeries = ref<ISeriesItem | null>(null)
    const searchKeyword = ref('')

    // 计算属性
    const filteredSeriesList = computed(() => {
        if (!searchKeyword.value) return seriesList.value

        const filterSeries = (series: ISeriesItem[]): ISeriesItem[] => {
            return series.filter(item => {
                const nameMatch = item.name.toLowerCase().includes(searchKeyword.value.toLowerCase())
                const descriptionMatch = item.description.toLowerCase().includes(searchKeyword.value.toLowerCase())

                // 递归过滤子系列
                const filteredChildren = filterSeries(item.children)

                // 如果当前项匹配或有匹配的子项，则保留
                if (nameMatch || descriptionMatch || filteredChildren.length > 0) {
                    return {
                        ...item,
                        children: filteredChildren
                    }
                }
                return false
            }).filter(Boolean) as ISeriesItem[]
        }

        return filterSeries(seriesList.value)
    })

    // 方法
    const fetchSeriesList = async () => {
        try {
            loading.value = true
            const response = await managementProductApi.getSeriesList()

            if (response.isSuccess) {
                seriesList.value = response.data.seriesTree
            }
        } catch (error) {
            console.error('获取系列列表失败:', error)
        } finally {
            loading.value = false
        }
    }

    const uploadSeries = async (data: any) => {
        try {
            loading.value = true
            const response = await managementProductApi.uploadSeries(data)
            if (response.isSuccess) {
                // 上传成功后重新获取列表
                await fetchSeriesList()
                return true
            }
            return false
        } catch (error) {
            console.error('上传系列信息失败:', error)
            return false
        } finally {
            loading.value = false
        }
    }

    const setSelectedSeries = (series: ISeriesItem | null) => {
        selectedSeries.value = series
    }

    const setSearchKeyword = (keyword: string) => {
        searchKeyword.value = keyword
    }

    // 创建新系列
    const createNewSeries = (parentId: number) => {
        const newSeries: ISeriesItem = {
            id: undefined,
            name: '',
            parentId: parentId,
            topParentId: parentId === 0 ? 0 : findTopParentId(parentId),
            imgUrl: '',
            videoUrl: '',
            description: '',
            children: [],
            translations: {}
        }

        selectedSeries.value = newSeries
        return newSeries
    }

    // 查找顶级父级ID
    const findTopParentId = (parentId: number): number => {
        const findTopParent = (series: ISeriesItem[], id: number): number => {
            for (const item of series) {
                if (item.id === id) {
                    return item.topParentId || item.id
                }
                if (item.children) {
                    const found = findTopParent(item.children, id)
                    if (found) return found
                }
            }
            return id
        }

        return findTopParent(seriesList.value, parentId)
    }

    return {
        // 状态
        seriesList,
        loading,
        selectedSeries,
        searchKeyword,

        // 计算属性
        filteredSeriesList,

        // 方法
        fetchSeriesList,
        uploadSeries,
        setSelectedSeries,
        setSearchKeyword,
        createNewSeries
    }
})
