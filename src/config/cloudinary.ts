import { v2 as cloudinary, type UploadApiOptions } from "cloudinary";

import { AppError } from "@/utils/app.error.js";
import { config } from "./index.js";
import { TUPloadFileResponse } from "@/@types/express/index.js";

// configure
cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
});

// helper functions
export async function uploadImage(
  filePath: cloudinary.uploader.UploadFile,
  publicId?: string | null,
): Promise<TUPloadFileResponse> {
  try {
    // create the cloudinary upload options
    const options: UploadApiOptions = {
      ...(publicId && { public_id: publicId }),
      folder: config.cloudinary.folderName,
      overwrite: true,
      unique_filename: true,
      use_filename: true,
    };

    // upload the image
    const result = await cloudinary.uploader.upload(filePath, options);
    const { public_id, secure_url, url } = result;

    return { public_id, secure_url, url };
  } catch (error) {
    console.log("Something went wrong.", error);
    throw new AppError(500, "Failed to upload image.", "ServerError");
  }
}

export async function deleteImage(publicId: string) {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    const parsedResult = JSON.parse(result) as { result: string };

    return parsedResult;
  } catch (error) {
    throw new AppError(500, "Failed to delete Image.", "ServerError");
  }
}
