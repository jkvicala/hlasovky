import type { TranslationProgress, TranslationRequest } from '../domain/translation'
import { serve } from './protocol'
import { TranslationEngine } from './TranslationEngine'

const engine = new TranslationEngine()
serve<TranslationRequest, TranslationProgress>((request, onProgress) => engine.translate(request, onProgress))
