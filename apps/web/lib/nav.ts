/** GitHub Pages alt klasörü (ör. /sanayi-finans). Yerelde boş. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/** public/ altındaki dosyaların yolu. */
export const asset = (path: string) => `${BASE_PATH}${path}`

/** Sayfayı baştan yükleyerek gider (oturum değişince kullanılır). */
export function go(path: string) {
  window.location.assign(`${BASE_PATH}${path}`)
}

/** İş detay sayfasının adresi. */
export const jobHref = (id: string) => `/isler/detay?id=${id}`
