export const MEDIA_TYPES = {
    image: {
        resourceType: "image",
        mimeTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
        ],
    },

    video: {
        resourceType: "video",
        mimeTypes: [
            "video/mp4",
            "video/quicktime",
            "video/x-msvideo",
            "video/webm",
        ],
    },

    audio: {
        resourceType: "video",
        mimeTypes: [
            "audio/mpeg",
            "audio/wav",
            "audio/mp4",
            "audio/ogg",
        ],
    },

    document: {
        resourceType: "raw",
        mimeTypes: [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "application/vnd.ms-powerpoint",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            "text/plain",
            "text/csv",
        ],
    },
};