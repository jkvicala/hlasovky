const RELOAD_FLAG = 'hlasovky-isolation-reload'
const ACTIVATION_TIMEOUT_MS = 4_000

/**
 * Zaregistruje service worker. Při úplně prvním otevření stránku jednou obnoví,
 * protože hlavičky pro běh na více jádrech platí až od dalšího načtení.
 * Vrací true, když se stránka právě obnovuje a nemá smysl nic kreslit.
 */
export async function setupServiceWorker(url: string): Promise<boolean> {
  if (!('serviceWorker' in navigator)) return false
  try {
    await navigator.serviceWorker.register(url)
  } catch (error) {
    console.warn('Service worker se nepodařilo zaregistrovat', error)
    return false
  }
  if (crossOriginIsolated || sessionStorage.getItem(RELOAD_FLAG)) return false
  if (!(await waitForController())) return false
  sessionStorage.setItem(RELOAD_FLAG, '1')
  location.reload()
  return true
}

function waitForController(): Promise<boolean> {
  if (navigator.serviceWorker.controller) return Promise.resolve(true)
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), ACTIVATION_TIMEOUT_MS)
    navigator.serviceWorker.addEventListener(
      'controllerchange',
      () => {
        clearTimeout(timer)
        resolve(true)
      },
      { once: true },
    )
  })
}
