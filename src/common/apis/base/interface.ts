// 存放通用的interface


// ===================================== 首页系列和推荐产品 =====================================  //
export interface IHomePageSeriesTranslation {
    name : string
    description: string
}

export interface IHomePageSeriesItem {
    id: number,
    name: string;
    imgUrl?: string;
    videoUrl?: string;
    description?: string;
    sortOrder: number;
    seriesId?: number; // 绑定的系列ID
    translations?: Record<string, IHomePageSeriesTranslation>
}


export interface IHomePageFeaturedProductTranslation {
    title: string;
    subTitle: string;
    description: string;
}

export interface IHomePageFeaturedProductItem {
    id: number; //  item的唯一标识
    desktopBg: string; // 桌面端背景视频URL
    mobileBg: string; // 移动端背景视频URL
    title: string;
    subTitle?: string;
    description: string;
    img?: string;
    productId: number; // 绑定的产品id
    sortOrder: number;
    translations?: Record<string, IHomePageFeaturedProductTranslation>;
}

