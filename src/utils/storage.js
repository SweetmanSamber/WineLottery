export const readStorage = (key, fallback) => {
  if (typeof window === 'undefined') {
    return fallback
  }

  const saved = window.localStorage.getItem(key)

  if (!saved) {
    return fallback
  }

  try {
    return JSON.parse(saved)
  } catch {
    return fallback
  }
}
