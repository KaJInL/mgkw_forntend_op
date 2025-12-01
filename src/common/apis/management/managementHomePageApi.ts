import {http} from "@/plugin/axios";
import {IHomePageFeaturedProductItem,IHomePageSeriesItem} from "@/common/apis/base/interface";
import {IBaseResponse} from "@/common/apis/base/Res";

enum HomePageApiEnum {
    HOME_PAGE_INFO = '/admin/web/homePage/info',
    UPDATE_HOME_PAGE_INFO = '/admin/web/homePage/update'
}


export interface HomePageInfo {
    featuredProducts: IHomePageFeaturedProductItem[];
    series: IHomePageSeriesItem[];
}

/**
 * 获取首页信息
 */
const getHomePageInfo = async ():Promise<IBaseResponse<HomePageInfo>> => {
    return await http.get<HomePageInfo>(HomePageApiEnum.HOME_PAGE_INFO)
}


/**
 * 更新首页信息
 */
const uploadHomePageInfo = async (data: HomePageInfo) => {
    return await http.post(HomePageApiEnum.UPDATE_HOME_PAGE_INFO, data)
}


export default {getHomePageInfo,uploadHomePageInfo}