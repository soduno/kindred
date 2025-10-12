/** Large enough for a full-screen story on a phone, small enough to load fast. */
export const MEDIA_MAX_WIDTH = 1080;
export const MEDIA_MAX_HEIGHT = 1920;
export const MEDIA_WEBP_QUALITY = 82;

export const UPLOAD_LIMIT = 30;
export const UPLOAD_WINDOW_SECONDS = 60 * 60;

/** Files are named after the media id, so they never change: cache them for a year. */
export const MEDIA_CACHE_CONTROL = "public, max-age=31536000, immutable";
export const MEDIA_FILE_PATTERN = /^[0-9a-f-]{36}\.webp$/;
