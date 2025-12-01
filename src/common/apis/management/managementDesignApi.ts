import { http } from "@/plugin/axios";
import { IBaseResponse } from "@/common/apis/base/Res";

// ==== API 路径枚举 ====
enum DesignApiEnum {
    // 设计作品相关
    DESIGN_LIST = '/admin/design/list',
    DESIGN_INFO = '/admin/design/info',
    DESIGN_CREATE = '/admin/design/create',
    DESIGN_UPDATE = '/admin/design/update',
    DESIGN_DELETE = '/admin/design/delete',
}

// ==== 设计作品列表 ====

// 设计作品列表项接口
export interface IDesignListItem {
    id: number;
    title: string;
    description?: string;
    coverImgUrl?: string;
    imgUrls?: string[];
    videoUrls?: string[];
    productId?: number;
    designerId?: number;
    isPublished: boolean;
    viewCount: number;
    likeCount: number;
    createdAt: string;
    updatedAt: string;
}

// 设计作品列表查询参数接口
export interface IDesignListReq {
    pageNo: number;
    pageSize: number;
    title?: string;
    designerId?: number;
    isPublished?: boolean;
}

// 设计作品列表响应接口
export interface IDesignListRes {
    pageNo: number;
    pageSize: number;
    total: number;
    list: IDesignListItem[];
}

/**
 * 获取设计作品列表
 */
const getDesignList = async (params: IDesignListReq): Promise<IBaseResponse<IDesignListRes>> => {
    return await http.get<IDesignListRes>(DesignApiEnum.DESIGN_LIST, params)
}

// ==== 获取设计作品详情 ====

// 设计作品详情请求接口
export interface IDesignInfoReq {
    id: number;
}

// 设计作品详情响应接口
export interface IDesignInfoRes {
    id: number;
    title: string;
    description?: string;
    coverImgUrl?: string;
    imgUrls?: string[];
    videoUrls?: string[];
    productId?: number;
    designerId?: number;
    isPublished: boolean;
    viewCount: number;
    likeCount: number;
    createdAt: string;
    updatedAt: string;
}

/**
 * 获取设计作品详情
 */
const getDesignInfo = async (id: number): Promise<IBaseResponse<IDesignInfoRes>> => {
    return await http.get<IDesignInfoRes>(DesignApiEnum.DESIGN_INFO, { id })
}

// ==== 创建设计作品 ====

// 创建设计作品请求接口
export interface IDesignCreateReq {
    title: string;
    description?: string;
    coverImgUrl?: string;
    imgUrls?: string[];
    videoUrls?: string[];
    productId?: number;
    designerId?: number;
    isPublished?: boolean;
}

// 创建设计作品响应接口
export interface IDesignCreateRes {
    id: number;
    message?: string;
}

/**
 * 创建设计作品
 */
const createDesign = async (data: IDesignCreateReq): Promise<IBaseResponse<IDesignCreateRes>> => {
    return await http.post<IDesignCreateRes>(DesignApiEnum.DESIGN_CREATE, data)
}

// ==== 更新设计作品 ====

// 更新设计作品请求接口
export interface IDesignUpdateReq {
    id: number;
    title?: string;
    description?: string;
    coverImgUrl?: string;
    imgUrls?: string[];
    videoUrls?: string[];
    productId?: number;
    designerId?: number;
    isPublished?: boolean;
}

// 更新设计作品响应接口
export interface IDesignUpdateRes {
    id: number;
    message?: string;
}

/**
 * 更新设计作品
 */
const updateDesign = async (data: IDesignUpdateReq): Promise<IBaseResponse<IDesignUpdateRes>> => {
    return await http.post<IDesignUpdateRes>(DesignApiEnum.DESIGN_UPDATE, data)
}

// ==== 删除设计作品 ====

// 删除设计作品请求接口
export interface IDesignDeleteReq {
    id: number;
}

/**
 * 删除设计作品
 */
const deleteDesign = async (data: IDesignDeleteReq) => {
    return await http.post(DesignApiEnum.DESIGN_DELETE, data)
}

// ==== 导出 ====
export default { 
    // 设计作品相关
    getDesignList,
    getDesignInfo,
    createDesign,
    updateDesign,
    deleteDesign
}
