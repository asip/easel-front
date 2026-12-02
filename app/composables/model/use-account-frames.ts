import type {
  Frame,
  FrameResource,
  FramesResource,
  BackendErrorsResource,
  QueryApiOptions,
} from '~/types'

import { useAccountFrameQuery } from './query'

export const useAccountFrames = function () {
  const { queryApi } = useApi()

  const { create } = useEntity<Frame, FrameResource>()

  const { flash, clearFlash } = useFlash()
  const { accountToken, clearAccount } = useAccount()

  const { frameQuery } = useAccountFrameQuery()

  const { backendErrorInfo } = useApiError(flash, { clearAccount })

  const makeFrame = ({ from, page }: { from: FrameResource; page: number }): Frame => {
    const frame: Frame = create({ from })
    frame.file = null
    frame.preview_url = null
    frame.page = page
    return frame
  }

  const frameList = ref<Frame[]>([])
  const frames = ref<Frame[]>([])

  const clearFrames = (): void => {
    frames.value.splice(0)
  }

  const {
    firstPage,
    pages,
    currentPage,
    prev: prevPage,
    next: nextPage,
    decrement,
    increment,
    minPage,
    maxPage,
  } = useMorePage('profile')

  const getFrames = async (options?: { cache?: boolean }): Promise<void> => {
    const queryOptions: QueryApiOptions = {
      query: {
        page: currentPage.value,
      },
      token: accountToken.value,
      cache: options?.cache ?? true,
    }

    const { token, data, error } = await queryApi<FramesResource, BackendErrorsResource>(
      '/account/frames',
      queryOptions,
    )

    clearFlash()

    if (error.value) {
      backendErrorInfo.value = error.value

      throw createError({
        status: error.value.status,
        statusText: error.value.message,
        message: flash.value.alert,
      })
    } else if (data.value) {
      const { frames: frameRsList, meta } = data.value
      // console.log(frameList)
      // console.log(meta)

      if (frameRsList) {
        frameList.value.splice(0)
        for (const frame of frameRsList) {
          // console.log(comment);
          frameList.value.push(makeFrame({ from: frame, page: currentPage.value }))
        }
        // console.log(frames)
      }
      if (meta) {
        frameQuery.value.pages = meta.pagination.pages
        frameQuery.value.total = meta.pagination.count
      }
      accountToken.value = token.value
    }
  }

  const current = async (options?: { cache?: boolean }): Promise<void> => {
    clearFrames()
    firstPage.value = frameQuery.value.page
    // console.log(`current page: ${currentPage.value}`)
    await getFrames({ cache: options?.cache ?? true })
    frames.value = frames.value.concat(frameList.value)
    pages.value = frameQuery.value.pages
  }

  const more = async (): Promise<void> => {
    await getFrames({ cache: false })
  }

  const prev = async (): Promise<void> => {
    decrement()
    await more()
    frames.value = frameList.value.concat(frames.value)
  }

  const next = async (): Promise<void> => {
    increment()
    await more()
    frames.value = frames.value.concat(frameList.value)
  }

  return {
    frameQuery,
    getFrames,
    current,
    prev,
    next,
    prevPage,
    nextPage,
    frames,
    minPage,
    maxPage,
  }
}
