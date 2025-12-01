import {http} from "@/plugin/axios";
import {IHomePageFeaturedProductItem, IHomePageSeriesItem} from "@/common/apis/base/interface";

enum HomePageApi {
    HOME_PAGE_INFO = "/web/homePage"
}

export interface HomePageInfo {
    featuredProducts: IHomePageFeaturedProductItem[];
    series: IHomePageSeriesItem[];
}

/**
 * 获取首页推荐产品信息
 * 返回格式与 managementHomePageApi 保持一致
 */
const getHomePageInfo = async () => {
    return await http.get<HomePageInfo>(HomePageApi.HOME_PAGE_INFO)
}

export default {getHomePageInfo}