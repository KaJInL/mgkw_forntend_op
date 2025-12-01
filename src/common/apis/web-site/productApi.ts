import {IHomePageSeriesItem} from "@/common/apis/base/interface";
import {http} from "@/plugin/axios";
import {IBaseResponse, IPageRes} from "@/common/apis/base/Res";

export enum ProductApiEnum {
    SERIES_LIST = '/web/series/list',
    PRODUCT_LIST = '/web/product/list',
    PRODUCT_DETAIL = '/web/product/detail',
}

// ---------------------------------------- 产品系列信息 ---------------------------------------- //

/**
 * 产品系列类型
 */
export interface ISeriesRes {
    series: IHomePageSeriesItem[]
}

/**
 * 获取系列列表
 * @param parentId 系列名称
 */
const getSeriesList = async (parentId?: number): Promise<IBaseResponse<ISeriesRes>> => {
    return await http.get<ISeriesRes>(ProductApiEnum.SERIES_LIST, {parentId})
}

// ---------------------------------------- 产品列表 ---------------------------------------- //

/**
 * 产品列表请求参数类型
 */
export interface IProductListReq {
    seriesId?: number;
    categoryName?: string;
    pageNo: string;
    pageSize: string;
}

/**
 * 产品列表项类型
 */
export interface IProductListItem {
    id: number;
    name: string;
    coverImgUrl: string;
    imgUrls: string[]
}

/**
 * 产品列表响应类型
 */
export interface IProductListRes extends IPageRes<IProductListItem> {
}

/**
 * 获取产品列表
 */
const getProductList = async (params: IProductListReq): Promise<IBaseResponse<IProductListRes>> => {
    return await http.get<IProductListRes>(ProductApiEnum.PRODUCT_LIST, params)
}

// ---------------------------------------- 产品详情 ---------------------------------------- //

export interface IProductSkuRes {
    id: number;
    imageUrls: string[];
    productId: number;
    name: string;
    attributes: Record<string, string>;
    price: string;
    stock: number;
    isEnabled: boolean;
}

export interface IProductSpecRes {
    name: string;
    values: string[];
}

export interface IProductDetailRes {
    id: number;
    category: string;
    categoryId: number;
    name: string;
    coverImgUrl: string;
    imgUrls: string[];
    videoUrl: string;
    model3DUrl: string;
    description: string;
    detailRichText?: string;
    seriesId: number | null;
    specs: IProductSpecRes[];
    isEnabled: boolean;
    createUid: number | null;
    createdAt: string; // ISO datetime string
    updatedAt: string; // ISO datetime string
    skus?: IProductSkuRes[];
}

/**
 * 获取产品详情介绍
 */
const getProductDetail = async (productId: number) => {
    return await http.get<IProductDetailRes>(ProductApiEnum.PRODUCT_DETAIL, {productId})
}

export default {getSeriesList, getProductList, getProductDetail}