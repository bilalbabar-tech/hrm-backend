import {
    uploadToCloudinary,
    deleteFromCloudinary,
} from "../services/cloudinary.service.js";


export const cloudinaryUpload = ({
    folder = "HRM",
} = {}) => {

    return async (req, res, next) => {

        const files = Object.values(req.files || {}).flat();

        req.media = [];
        req.mediaByField = {};

        if (!files.length) {
            return next();
        }

        const uploadedMedia = [];

        try {

            // Upload all files
            const results = await Promise.allSettled(
                files.map((file) =>
                    uploadToCloudinary(file, {
                        folder,
                    })
                )
            );

            // Collect successful uploads
            results.forEach((result, index) => {

                if (result.status === "fulfilled") {

                    uploadedMedia.push({
                        fieldName: files[index].fieldname,
                        ...result.value,
                    });

                }
            });

            // Check upload failures
            const failedUpload = results.find(
                (result) => result.status === "rejected"
            );

            if (failedUpload) {

                // Cleanup successful uploads
                await Promise.allSettled(
                    uploadedMedia.map((media) =>
                        deleteFromCloudinary(
                            media.publicId,
                            media.resourceType
                        )
                    )
                );

                return next(failedUpload.reason);
            }

            // Attach media to request
            req.media = uploadedMedia;

            // Group by field name
            req.mediaByField = uploadedMedia.reduce(
                (acc, media) => {

                    if (!acc[media.fieldName]) {
                        acc[media.fieldName] = [];
                    }

                    acc[media.fieldName].push(media);

                    return acc;

                },
                {}
            );

            next();

        } catch (error) {

            // Cleanup in case of unexpected errors
            await Promise.allSettled(
                uploadedMedia.map((media) =>
                    deleteFromCloudinary(
                        media.publicId,
                        media.resourceType
                    )
                )
            );

            next(error);
        }
    };
};