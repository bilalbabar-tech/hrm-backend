import multer from "multer";
import { MEDIA_TYPES } from "../config/media.config.js";

const storage = multer.memoryStorage();

export const uploadMedia = ({
    fields = [],
    maxFileSizeMB = 10,
    maxFiles = 10,
} = {}) => {

    const fieldConfig = new Map(
        fields.map((field) => [field.name, field])
    );

    const allowedMimeTypes = new Set(
        fields.flatMap((field) =>
            field.types.flatMap((type) =>
                MEDIA_TYPES[type]?.mimeTypes || []
            )
        )
    );

    const upload = multer({
        storage,

        limits: {
            fileSize: maxFileSizeMB * 1024 * 1024,
            files: maxFiles,
            fields: 30,
        },

        fileFilter: (req, file, cb) => {

            const config = fieldConfig.get(file.fieldname);

            if (!config) {
                return cb(
                    new Error(`Unexpected file field: ${file.fieldname}`)
                );
            }

            if (!allowedMimeTypes.has(file.mimetype)) {
                return cb(
                    new Error(`Unsupported file type: ${file.mimetype}`)
                );
            }

            const isAllowed = config.types.some((type) =>
                MEDIA_TYPES[type]?.mimeTypes.includes(file.mimetype)
            );

            if (!isAllowed) {
                return cb(
                    new Error(
                        `File type not allowed for ${file.fieldname}`
                    )
                );
            }

            cb(null, true);
        },
    });

    return upload.fields(
        fields.map(({ name, maxCount = 1 }) => ({
            name,
            maxCount,
        }))
    );
};