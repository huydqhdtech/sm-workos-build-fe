import Cookies from "js-cookie"

export const COOKIE_KEY = {
  AUTH_TOKEN: "auth_token",
} as const

export const setCookie = (key: string, value: unknown, options?: Cookies.CookieAttributes) => {
  Cookies.set(key, JSON.stringify(value), options)
}

export const safeParseJSON = (value: string) => {
  try {
    const parsedValue = JSON.parse(value)
    return parsedValue
  } catch {
    return value
  }
}

export const getCookie = <T = unknown>(key: string): T | undefined => {
  const cookieValue = Cookies.get(key)
  return cookieValue ? (safeParseJSON(cookieValue) as T) : undefined
}

export const removeCookie = (key: string) => {
  Cookies.remove(key)
}
