import type GLightbox from 'glightbox'

import { useGLightbox } from './g-lightbox'
import { usePhotoSwipe } from './photoswipe'

type PSOptions = { selector: string }
type GLOptions = { selector: string; factory?: typeof GLightbox }
type LightboxOptions = { ps?: PSOptions; gl?: GLOptions }

export const useLightbox = function ({ ps, gl }: LightboxOptions) {
  const { init: initPS, close: closePS } = usePhotoSwipe(ps?.selector)
  const { init: initGL, close: closeGL } = useGLightbox({
    factory: gl?.factory,
    selector: gl?.selector,
  })

  const init = async (): Promise<void> => {
    if (ps?.selector) await initPS()
    if (gl?.selector) initGL()
  }

  const close = (): void => {
    if (ps?.selector) closePS()
    if (gl?.selector) closeGL()
  }

  return { init, close }
}
