import type GLightbox from 'glightbox'

import { useGLightbox } from './g-lightbox'
import { usePhotoSwipe } from './photoswipe'

type LbOptions = { selector: string; func?: typeof GLightbox }
type LightboxOptions = { ps?: LbOptions; gl?: LbOptions }

export const useLightbox = function ({ ps, gl }: LightboxOptions) {
  const { init: initPS, close: closePS } = usePhotoSwipe(ps?.selector)
  const { init: initGL, close: closeGL } = useGLightbox({ func: gl?.func, selector: gl?.selector })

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
