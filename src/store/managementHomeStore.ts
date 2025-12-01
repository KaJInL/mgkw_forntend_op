import {defineStore} from "pinia";
import {ref} from "vue";
import managementHomePageApi, {HomePageInfo} from "@/common/apis/management/managementHomePageApi";
import {IHomePageSeriesItem, IHomePageFeaturedProductItem} from "@/common/apis/base/interface";
import {message} from "ant-design-vue";

export const useManagementHomeStore = defineStore("managementHomeStore", () => {
    // 首页数据
    const homePageInfo = ref<HomePageInfo>({
        featuredProducts: [
            // 添加一些测试数据以便调试
            {
                id: 1,
                desktopBg: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                mobileBg: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
                title: "测试特色产品1",
                subTitle: "这是测试特色产品1的副标题",
                description: "这是测试特色产品1的描述",
                img: "https://via.placeholder.com/400x300",
                productId: 1001,
                sortOrder: 1
            },
            {
                id: 2,
                desktopBg: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
                mobileBg: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
                title: "测试特色产品2",
                subTitle: "这是测试特色产品2的副标题",
                description: "这是测试特色产品2的描述",
                img: "https://via.placeholder.com/400x300",
                productId: 1002,
                sortOrder: 2
            }
        ],
        series: [
            // 添加一些测试数据以便调试
            {
                id: 1,
                name: "测试系列1",
                imgUrl: "https://via.placeholder.com/300x200",
                videoUrl: "",
                description: "这是测试系列1的描述",
                sortOrder: 1,
                seriesId: 1001
            },
            {
                id: 2,
                name: "测试系列2",
                imgUrl: "https://via.placeholder.com/300x200",
                videoUrl: "",
                description: "这是测试系列2的描述",
                sortOrder: 2,
                seriesId: 1002
            }
        ]
    })

    // 是否有保存未更改
    const hasUnsavedChanges = ref(false)
    
    // 标记数据已更改
    const markAsChanged = () => {
        hasUnsavedChanges.value = true
    }
    
    // 统一更新所有数据
    const updateAllData = async () => {
        const res = await managementHomePageApi.uploadHomePageInfo(homePageInfo.value)
        if (res.isSuccess) {
            hasUnsavedChanges.value = false
            message.success("数据更新成功")
        } else {
            message.error(res.message || "数据更新失败")
            throw new Error(res.message)
        }
    }

    // ===================== 数据加载处理 =====================//
    const loadDataLoading = ref(false)
    const loadData = async () => {
        loadDataLoading.value = true
        const res = await managementHomePageApi.getHomePageInfo()
        if (res.isSuccess) {
            homePageInfo.value = res.data

            // 给刚加载回来的数据,加一个id,后期处理
            if (homePageInfo.value.series && homePageInfo.value.series.length > 0) {
                homePageInfo.value.series.forEach((item, index) => {
                    if (!item.id) {
                        item.id = index + 1;
                    }
                    if (!item.sortOrder) {
                        item.sortOrder = index + 1;
                    }
                });
            }

            // 给刚加载回来的特色产品数据,加一个id,后期处理
            if (homePageInfo.value.featuredProducts && homePageInfo.value.featuredProducts.length > 0) {
                homePageInfo.value.featuredProducts.forEach((item, index) => {
                    if (!item.id) {
                        item.id = index + 1;
                    }
                    if (!item.sortOrder) {
                        item.sortOrder = index + 1;
                    }
                });
            }
        }
        loadDataLoading.value = false
    }

    // ===================== 特色产品管理 =====================//
    const featuredProductManager = {
        editingFeaturedProduct: ref<IHomePageFeaturedProductItem>({
            id: 0,
            desktopBg: "",
            mobileBg: "",
            title: "",
            subTitle: "",
            description: "",
            img: "",
            productId: 0,
            sortOrder: 0
        }),
        isEditorMode: ref(false),
        // 打开特色产品编辑器
        openFeaturedProductEditor: (item: IHomePageFeaturedProductItem) => {
            featuredProductManager.editingFeaturedProduct.value = {...item}
            featuredProductManager.isEditorMode.value = true
        },
        // 关闭特色产品编辑器
        closeFeaturedProductEditor: () => {
            featuredProductManager.isEditorMode.value = false
        },
        copyFeaturedProduct: (item: IHomePageFeaturedProductItem) => {
            // 获取当前 featuredProducts 列表
            const featuredProductsList = homePageInfo.value.featuredProducts

            // 生成新的 id（这里用最大 id + 1）
            const newId = (featuredProductsList.length ? Math.max(...featuredProductsList.map(s => s.id)) : 0) + 1

            // 生成新的 sortOrder（放在最后）
            const newSortOrder = (featuredProductsList.length ? Math.max(...featuredProductsList.map(s => s.sortOrder)) : 0) + 1

            // 创建新对象
            const newFeaturedProduct: IHomePageFeaturedProductItem = {
                ...item,
                id: newId,
                sortOrder: newSortOrder
            }

            // 加入数组
            homePageInfo.value.featuredProducts.push(newFeaturedProduct)
            markAsChanged()
        },

        // 删除特色产品
        onFeaturedProductDelete: (id: number) => {
            homePageInfo.value.featuredProducts = homePageInfo.value.featuredProducts.filter(item => item.id !== id)
            markAsChanged()
        },
        // 特色产品信息修改
        onFeaturedProductChange: (id: number, newItem: IHomePageFeaturedProductItem) => {
            homePageInfo.value.featuredProducts = homePageInfo.value.featuredProducts.map(item => {
                if (item.id === id) {
                    return {...item, ...newItem}
                }
                return item
            })
            featuredProductManager.isEditorMode.value = false
            markAsChanged()
        },
        // 创建新的特色产品,但是不保存
        createNewFeaturedProduct: () => {
            // 获取当前 featuredProducts 列表
            const featuredProductsList = homePageInfo.value.featuredProducts
            // 生成新的 id（这里用最大 id + 1）
            const newId = (featuredProductsList.length ? Math.max(...featuredProductsList.map(s => s.id)) : 0) + 1

            // 生成新的 sortOrder（放在最后）
            const newSortOrder = (featuredProductsList.length ? Math.max(...featuredProductsList.map(s => s.sortOrder)) : 0) + 1

            featuredProductManager.editingFeaturedProduct.value = {
                id: newId,
                desktopBg: "",
                mobileBg: "",
                title: "",
                subTitle: "",
                description: "",
                img: "",
                productId: 0,
                sortOrder: newSortOrder
            }
            // 打开编辑器
            featuredProductManager.openFeaturedProductEditor(featuredProductManager.editingFeaturedProduct.value)
        },
        // 保存新创建的特色产品
        saveNewFeaturedProduct: async (featuredProduct: IHomePageFeaturedProductItem) => {
            // 通过id检查是否在原来的列表中存在
            const exist = homePageInfo.value.featuredProducts.find(item => item.id === featuredProduct.id)

            // 存在则更新
            if (exist) {
                featuredProductManager.onFeaturedProductChange(featuredProduct.id, featuredProduct)
                return
            }
            // 不存直接添加到列表中
            homePageInfo.value.featuredProducts = [...homePageInfo.value.featuredProducts, featuredProduct]
            featuredProductManager.isEditorMode.value = false
            markAsChanged()
        },
        uploadFeaturedProducts: async () => {
            const res = await managementHomePageApi.uploadHomePageInfo(homePageInfo.value)
            if (res.isSuccess) {
                message.success("上传成功")
                return
            }
            message.error(res.message)
        },
        // 排序结束,重新设置sortOrder
        handleDragEnd: () => {
            homePageInfo.value.featuredProducts.forEach((item, index) => {
                item.sortOrder = index + 1;
            })
            markAsChanged()
        }
    }


    // ===================== 系列管理 =====================//
    const seriesManager = {
        editingSeries: ref<IHomePageSeriesItem>({
            id: 0,
            name: "",
            imgUrl: "",
            videoUrl: "",
            description: "",
            sortOrder: 0,
            seriesId: 0
        }),
        isEditorMode: ref(false),
        // 打开系列编辑器
        openSeriesEditor: (item: IHomePageSeriesItem) => {
            seriesManager.editingSeries.value = {...item}
            seriesManager.isEditorMode.value = true
        },
        // 关闭系列编辑器
        closeSeriesEditor: () => {
            seriesManager.isEditorMode.value = false
        },
        copySeries: (item: IHomePageSeriesItem) => {
            // 获取当前 series 列表
            const seriesList = homePageInfo.value.series

            // 生成新的 id（这里用最大 id + 1）
            const newId = (seriesList.length ? Math.max(...seriesList.map(s => s.id)) : 0) + 1

            // 生成新的 sortOrder（放在最后）
            const newSortOrder = (seriesList.length ? Math.max(...seriesList.map(s => s.sortOrder)) : 0) + 1

            // 创建新对象
            const newSeries: IHomePageSeriesItem = {
                ...item,
                id: newId,
                sortOrder: newSortOrder
            }

            // 加入数组
            homePageInfo.value.series.push(newSeries)
            markAsChanged()
        },

        // 删除系列
        onSeriesDelete: (id: number) => {
            homePageInfo.value.series = homePageInfo.value.series.filter(item => item.id !== id)
            markAsChanged()
        },
        // 系列信息修改
        onSeriesChange: (id: number, newItem: IHomePageSeriesItem) => {
            homePageInfo.value.series = homePageInfo.value.series.map(item => {
                if (item.id === id) {
                    return {...item, ...newItem}
                }
                return item
            })
            seriesManager.isEditorMode.value = false
            markAsChanged()
        },
        // 创建新的系列,但是不保存
        createNewSeries: () => {
            // 获取当前 series 列表
            const seriesList = homePageInfo.value.series
            // 生成新的 id（这里用最大 id + 1）
            const newId = (seriesList.length ? Math.max(...seriesList.map(s => s.id)) : 0) + 1

            // 生成新的 sortOrder（放在最后）
            const newSortOrder = (seriesList.length ? Math.max(...seriesList.map(s => s.sortOrder)) : 0) + 1

            seriesManager.editingSeries.value = {
                id: newId,
                name: "",
                imgUrl: "",
                videoUrl: "",
                description: "",
                sortOrder: newSortOrder,
                seriesId: 0
            }
            // 打开编辑器
            seriesManager.openSeriesEditor(seriesManager.editingSeries.value)
        },
        // 保存新创建的系列
        saveNewSeries: async (series: IHomePageSeriesItem) => {
            // 通过id检查是否在原来的列表中存在
            const exist = homePageInfo.value.series.find(item => item.id === series.id)

            // 存在则更新
            if (exist) {
                seriesManager.onSeriesChange(series.id, series)
                return
            }
            // 不存直接添加到列表中
            homePageInfo.value.series = [...homePageInfo.value.series, series]
            seriesManager.isEditorMode.value = false
            markAsChanged()
        },
        uploadSeries: async () => {
            const res = await managementHomePageApi.uploadHomePageInfo(homePageInfo.value)
            if (res.isSuccess) {
                message.success("上传成功")
                return
            }
            message.error(res.message)
        },
        // 排序结束,重新设置sortOrder
        handleDragEnd: () => {
            homePageInfo.value.series.forEach((item, index) => {
                item.sortOrder = index + 1;
            })
            markAsChanged()
        }
    }

    // ===================== 编辑器 =====================//
    enum EditorEnum {
        FEATURED_PRODUCT = "主推产品",
        SERIES = "系列"
    }

    const currentEditorEnum = ref<EditorEnum>(EditorEnum.FEATURED_PRODUCT)

    return {
        homePageInfo,
        hasUnsavedChanges,
        markAsChanged,
        updateAllData,
        loadData,
        loadDataLoading,
        currentEditorEnum,
        EditorEnum,
        seriesManager,
        featuredProductManager
    }
})