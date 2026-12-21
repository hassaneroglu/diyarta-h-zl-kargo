// Statik derlemede sunucu fonksiyonu yoktur; sorgular src/lib/kargo-api.ts üzerinden yapılır.
export const lookupKargo = (): never => {
  throw new Error("Statik derlemede sunucu fonksiyonu kullanılamaz.");
};
