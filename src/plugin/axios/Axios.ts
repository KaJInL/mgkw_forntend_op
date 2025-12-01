import axios, {AxiosInstance, AxiosRequestConfig} from "axios";
import localStorageUtil from "@/common/helper/localStorageHelper";
import LocalStorageUtil from "@/common/helper/localStorageHelper";
import errorCodeHandler from "@/plugin/axios/errorCodeHandler";
import {IBaseResponse} from "@/common/apis/base/Res";
import { getLocale } from "@/plugin/i18n";


export default class Axios {
    private instance: AxiosInstance

    constructor(config: AxiosRequestConfig) {
        this.instance = axios.create(config)
        this.interceptors()
    }


    private interceptors() {
        this.interceptorsReq()
        this.interceptorsRes()
    }

    /**
     * 请求拦截
     */
    private interceptorsReq() {
        this.instance.interceptors.request.use(config => {
            // 添加认证token
            config.headers.Authorization = localStorageUtil.get(LocalStorageUtil.LocalStorageKey.TOKEN)
            
            // 添加语言标识
            const currentLocale = getLocale()
            config.headers['Accept-Language'] = currentLocale
            config.headers['X-Locale'] = currentLocale
            
            return config
        }, error => {
            return Promise.reject(error)
        })
    }

    /**
     * 响应拦截
     */
    private interceptorsRes() {
        this.instance.interceptors.response.use(
            res => {
                if (!res.data.isSuccess) {
                    errorCodeHandler.handlerCodeError(res.data)
                }
                return res
            },
            error => {
                return Promise.reject(error)
            }
        )
    }

    public async request<T, D = IBaseResponse<T>>(config: AxiosRequestConfig) {
        return new Promise(async (resolve, reject) => {
            try {
                const response = await this.instance.request<D>(config)
                resolve(response.data)
            } catch (error) {
                reject(error)
            }
        }) as Promise<D>
    }

    public async get<T>(url: string, data: any = {}) {
        return this.request<T>({
            url: url,
            params: data,
            method: 'get'
        })
    }

    public async post<T>(url: string, data: any = {}, params: any = {}) {
        return this.request<T>({
            url: url,
            data,
            params,
            method: 'post',
        })
    }

    public async upload<T>(url: string, data: FormData) {
        return this.request<T>({
            url: url,
            data,
            method: 'post',
            headers: {
                "Content-Type": "multipart/form-data",
            }
        })
    }
}