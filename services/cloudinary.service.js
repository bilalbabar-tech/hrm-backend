import cloudinary from "../config/cloudinary.js";
import { MEDIA_TYPES } from "../config/media.config.js";
import path from "path";

const getResourceType = (mimetype) => {

    for (const config of Object.values(MEDIA_TYPES)) {

        if (config.mimeTypes.includes(mimetype)) {
            return config.resourceType;
        }
    }

    throw new Error("Unsupported media type");
};

// const getFileName = (file) => {
//     const extension = file.originalname.split(".").pop();

//     const name = file.originalname
//         .replace(/\.[^/.]+$/, "")
//         .replace(/[^a-zA-Z0-9_-]/g, "_");

//     return `${name}.${extension}`;
// };

// Generate Cloudinary-compatible filename
const getFileName = (file, resourceType) => {
    const { name, ext } = path.parse(file.originalname);

    const safeName = name.replace(
        /[^a-zA-Z0-9_-]/g,
        "_"
    );

    if (!safeName) {
        throw new Error("Invalid file name");
    }

    // Raw files require their original extension
    if (resourceType === "raw") {
        return `${safeName}${ext.toLowerCase()}`;
    }

    // Images and videos must not include extensions
    return safeName;
};

export const uploadToCloudinary = (file, options = {}) => {
    const {
        folder = "HRM",
        resourceType,
    } = options;

    const detectedResourceType = getResourceType(file.mimetype);
    const finalResourceType = resourceType || detectedResourceType;

    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: resourceType || detectedResourceType,
                // public_id: getFileName(file),
                public_id: getFileName(
                    file,
                    finalResourceType
                ),
                // use_filename: true,
                // unique_filename: true,
            },

            (error, result) => {

                if (error) {
                    return reject(error);
                }

                resolve({
                    url: result.secure_url,
                    publicId: result.public_id,
                    resourceType: result.resource_type,
                    format: result.format,
                    originalName: file.originalname,
                    mimeType: file.mimetype,
                    size: result.bytes,
                });
            }
        );

        stream.end(file.buffer);
    });
};


export const deleteFromCloudinary = async (
    publicId,
    resourceType = "image"
) => {

    if (!publicId) {
        return null;
    }

    return cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
        invalidate: true,
    });
};