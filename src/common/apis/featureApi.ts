import {http} from "@/plugin/axios";

enum FeatureApiEnum {
    UPLOAD_FILE = "/common/file/upload"
}

interface IUploadRes {
    url: string
}

const uploadFile = async (file: File) => {
    const formData = new FormData()
    formData.append("file", file)
    return http.upload<IUploadRes>(FeatureApiEnum.UPLOAD_FILE, formData)
}

export default {uploadFile}