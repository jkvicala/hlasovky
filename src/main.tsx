import { createRoot } from 'react-dom/client'
import { App, type Services } from './App'
import { CacheSharedInbox } from './services/CacheSharedInbox'
import { setupServiceWorker } from './services/serviceWorker'
import { WebAudioDecoder } from './services/WebAudioDecoder'
import { WorkerTranscriber } from './services/WorkerTranscriber'
import './styles.css'

const services: Services = {
  decoder: new WebAudioDecoder(),
  transcriber: new WorkerTranscriber(
    () => new Worker(new URL('./worker/whisper.worker.ts', import.meta.url), { type: 'module' }),
  ),
  inbox: new CacheSharedInbox(),
}

// Prosba, aby telefon stažený model nemazal, když mu dochází místo.
void navigator.storage?.persist?.()

const reloading = import.meta.env.PROD && (await setupServiceWorker('./sw.js'))
if (!reloading) createRoot(document.getElementById('root')!).render(<App services={services} />)
