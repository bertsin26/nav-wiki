import { inBrowser } from 'vitepress'

export async function showToast(message: string, description?: string) {
  if (!inBrowser) return
  try {
    const mod = await import('vue-sonner')
    mod.toast.success(message, description ? { description } : undefined)
  } catch {
    // Fallback silently if toast library unavailable
  }
}
