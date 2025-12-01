import {http} from "@/plugin/axios";
import {IBaseResponse, IListRes, IPageRes} from "@/common/apis/base/Res";

export enum DesignApiEnum {
    DESIGN_LIST = '/web/design/list',
    DESIGN_DETAIL = '/web/design/detail',
}

// ---------------------------------------- 设计作品列表 ---------------------------------------- //

/**
 * 设计作品列表请求参数类型
 */
export interface IDesignListReq {
    pageNo: number;
    pageSize: number;
    title?: string;
    designerId?: number;
}

/**
 * 设计作品列表项类型
 */
export interface IDesignListItem {
    id: number;
    title: string;
    coverImgUrl: string;
    designerId: number;
    designerName: string;
    viewCount : number;
    likeCount : number;
    isPublished: boolean;
    createdAt: string; // ISO datetime string
}


/**
 * 获取设计作品列表
 */
const getDesignList = async (params: IDesignListReq): Promise<IBaseResponse<IListRes<IDesignListItem>>> => {
    return await http.get<IListRes<IDesignListItem>>(DesignApiEnum.DESIGN_LIST, params)
}

// ---------------------------------------- 设计作品详情 ---------------------------------------- //

/**
 * 设计作品详情类型
 */
export interface IDesignDetailRes {
    id: number;
    title: string;
    description: string;
    coverImgUrl: string;
    imgUrls: string[];
    productId: number;
    designerId: number;
    designerName: string;
    isPublished: boolean;
    viewCount:number;
    likeCount:number
    createdAt: string; // ISO datetime string
    updatedAt: string; // ISO datetime string
}

/**
 * 获取设计作品详情
 */
const getDesignDetail = async (id: number): Promise<IBaseResponse<IDesignDetailRes>> => {
    return await http.get<IDesignDetailRes>(DesignApiEnum.DESIGN_DETAIL, {id})
}

export default {getDesignList, getDesignDetail}
