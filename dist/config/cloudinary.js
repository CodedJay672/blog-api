var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { v2 as cloudinary } from "cloudinary";
import { AppError } from "../utils/app.error.js";
import { config } from "./index.js";
// configure
cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
});
// helper functions
export function uploadImage(filePath, publicId) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // create the cloudinary upload options
            const options = Object.assign(Object.assign(Object.assign({}, (publicId && { public_id: publicId })), (!publicId && { folder: config.cloudinary.folderName })), { overwrite: true, unique_filename: true, use_filename: true });
            // upload the image
            const result = yield cloudinary.uploader.upload(filePath, options);
            const { public_id, secure_url, url } = result;
            return { public_id, secure_url, url };
        }
        catch (error) {
            console.log("Something went wrong.", error);
            throw new AppError(500, "Failed to upload image.", "ServerError");
        }
    });
}
export function deleteImage(publicId) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield cloudinary.uploader.destroy(publicId);
            return result;
        }
        catch (error) {
            throw new AppError(500, "Failed to delete Image.", "ServerError");
        }
    });
}
