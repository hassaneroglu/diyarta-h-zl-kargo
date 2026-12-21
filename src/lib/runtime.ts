/** `bun run build:static` ile üretilen, sunucu tarafı olmayan statik derlemede true olur. */
export const IS_STATIC = import.meta.env.VITE_STATIC_SPA === "1";
