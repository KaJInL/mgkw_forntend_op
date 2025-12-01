import {http} from "@/plugin/axios";
import {IBaseResponse, IListRes, IPageRes} from "@/common/apis/base/Res";

// ==== API 路径枚举 ====
enum ProductApiEnum {
    // 产品相关
    PRODUCT_LIST = '/admin/product/list',
    PRODUCT_INFO = '/admin/product/info',
    PRODUCT_UPLOAD = '/admin/product/upload',
    PRODUCT_DELETE = '/admin/product/delete',

    // 分类相关
    CATEGORY_LIST = '/admin/product/category/list',

    // 系列相关
    SERIES_LIST = '/admin/product/series/list',
    SERIES_UPLOAD = '/admin/product/series/upload',
}

// ==== 获取类目列表 ====

// 类目项接口
export interface ICategoryItem {
    id: number;
    name: string;
    topParentId: number;
    children: ICategoryItem[];
}

// 类目列表响应接口
export interface ICategoryListRes {
    list: ICategoryItem[];
}

/**
 * 获取类目列表
 */
const getCategoryList = async (): Promise<IBaseResponse<ICategoryListRes>> => {
    return await http.get<ICategoryListRes>(ProductApiEnum.CATEGORY_LIST)
}

// ==== 系列管理 ====

export interface ProductSeriesTranslation {
    id: string,
    product_series_id: number,
    language: string,
    name: string,
    description?: string
}

// 系列项類型
export interface ISeriesItem {
    id?: number;
    name: string;
    parentId: number;
    topParentId?: number;
    imgUrl: string;
    videoUrl: string;
    description: string;
    children: ISeriesItem[];
    translations: Record<string, ProductSeriesTranslation>;
}

// 系列列表响应類型
export interface ISeriesListRes {
    seriesTree: ISeriesItem[];
}

/**
 * 获取系列列表
 */
const getSeriesList = async (): Promise<IBaseResponse<ISeriesListRes>> => {
    return await http.get<ISeriesListRes>(ProductApiEnum.SERIES_LIST)
}


// 上传系列请求接口
export interface ISeriesUploadReq {
    id: number;
    name: string;
    parentId: number;
    imgUrl: string;
    videoUrl: string;
    description: string;
    translations: Record<string, ProductSeriesTranslation>;// 多语言翻译
}

// 上传系列响应接口
export interface ISeriesUploadRes {
    id: number;
    message: string;
}

/**
 * 上传系列信息
 */
const uploadSeries = async (data: ISeriesUploadReq) => {
    return await http.post(ProductApiEnum.SERIES_UPLOAD, data)
}

// ==== 获取产品管理 ====

// 产品列表项接口
export interface IProductListItem {
    id: number;
    name: string;
    coverImgUrl: string;
}

// 产品列表查询参数接口
export interface IProductListReq {
    pageNo: number;
    pageSize: number;
    productName?: string;
}

// 产品列表响应接口
export interface IProductListRes {
    pageNo: number;
    pageSize: number;
    total: number;
    list: IProductListItem[];
}

/**
 * 获取产品列表
 */
const getProductList = async (params: IProductListReq): Promise<IBaseResponse<IProductListRes>> => {
    return await http.get<IProductListRes>(ProductApiEnum.PRODUCT_LIST, params)
}


// 产品规格接口
export interface IProductSpec {
    name: string;
    values: string[];
}

// 产品SKU接口
export interface IProductSku {
    id?: number;
    name: string;
    price: string;
    stock: number;
    imageUrls: string[];
    attributes: Record<string, string>;
}

// 产品翻译接口
export interface IProductTranslation {
    language: string;
    name: string;
    description?: string;
    detailRichText?: string;
}

// 产品详情请求接口
export interface IProductInfoReq {
    id: number;
}

// 产品详情响应接口
export interface IProductInfoRes {
    id: number;
    category: string;
    categoryId: number;
    name: string;
    coverImgUrl: string;
    imgUrls: string[];
    videoUrl: string | null;
    model3DUrl?: string;
    description: string;
    detailRichText?: string;
    seriesId: number | null;
    isEnabled: boolean;
    createUid: number | null;
    createdAt: string;
    updatedAt: string;
    specs: IProductSpec[];
    skus: IProductSku[];
    translations?: IProductTranslation[];
}

/**
 * 获取产品详情
 */
const getProductInfo = async (id: number): Promise<IBaseResponse<IProductInfoRes>> => {
    return await http.get<IProductInfoRes>(ProductApiEnum.PRODUCT_INFO, {id})
}


// 产品上传请求接口
export interface IProductUploadReq {
    id?: number;
    category: string;
    categoryId: number;
    name: string;
    seriesId: number;
    coverImgUrl: string;
    imgUrls: string[];
    videoUrl: string;
    model3DUrl?: string;
    description: string;
    detailRichText?: string;
    isEnabled: boolean;
    specs: IProductSpec[];
    skus: IProductSku[];
    translations?: IProductTranslation[];
}

// 产品上传响应接口
export interface IProductUploadRes {
    id: number;
    message: string;
}

/**
 * 上传产品信息
 */
const uploadProduct = async (data: IProductUploadReq): Promise<IBaseResponse<IProductUploadRes>> => {
    return await http.post<IProductUploadRes>(ProductApiEnum.PRODUCT_UPLOAD, data)
}


/**
 * 删除产品
 */
const deleteProduct = async (id: number) => {
    return await http.post(ProductApiEnum.PRODUCT_DELETE, {id})
}

// ==== 导出 ====
export default {
    // 分类相关
    getCategoryList,

    // 系列相关
    getSeriesList,
    uploadSeries,

    // 产品相关
    getProductList,
    getProductInfo,
    uploadProduct,
    deleteProduct
}
