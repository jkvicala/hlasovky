import { createRoot } from 'react-dom/client'
import { App, type Services } from './App'
import { CacheSharedInbox } from './services/CacheSharedInbox'
import { IndexedDbRecordingStore } from './services/IndexedDbRecordingStore'
import { setupServiceWorker } from './services/serviceWorker'
import { WebAudioDecoder } from './services/WebAudioDecoder'
import { WorkerClient } from './services/WorkerClient'
import { WorkerTranscriber, WorkerTranslator } from './services/workerServices'
import './styles.css'

const services: Services = {
  decoder: new WebAudioDecoder(),
  transcriber: new WorkerTranscriber(
    new WorkerClient(() => new Worker(new URL('./worker/whisper.worker.ts', import.meta.url), { type: 'module' })),
  ),
  translator: new WorkerTranslator(
    new WorkerClient(() => new Worker(new URL('./worker/translation.worker.ts', import.meta.url), { type: 'module' })),
  ),
  store: new IndexedDbRecordingStore(),
  inbox: new CacheSharedInbox(),
}

// Prosba, aby telefon stažený model a hlasovky nemazal, když mu dochází místo.
void navigator.storage?.persist?.()

const reloading = import.meta.env.PROD && (await setupServiceWorker('./sw.js'))
if (!reloading) createRoot(document.getElementById('root')!).render(<App services={services} />)
