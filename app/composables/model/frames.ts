import type {
  Frame,
  FrameResource,
  FramesResource,
  BackendErrorsResource,
  QueryApiOptions,
} from '~/types'

import { useUserFrameQuery } from './query'

export const useUserFrames = function () {
  const { queryApi } = useApi()
  const { create } = useEntity<Frame, FrameResource>()

  const { flash, clearFlash } = useFlash()

  const { frameQuery, init: initFrameQuery } = useUserFrameQuery()

  const { backendErrorInfo } = useApiError(flash)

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
    increment,
    decrement,
    minPage,
    maxPage,
  } = useMorePage('userProfile')

  const getFrames = async (
    userId: string | undefined,
    options?: { cache?: boolean },
  ): Promise<void> => {
    const queryOptions: QueryApiOptions = {
      query: {
        page: currentPage.value,
      },
      cache: options?.cache ?? true,
    }

    const { data, error } = await queryApi<FramesResource, BackendErrorsResource>(
      `/users/${userId}/frames`,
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
    }
  }

  const current = async (
    userId: string | undefined,
    options?: { cache?: boolean },
  ): Promise<void> => {
    clearFrames()
    firstPage.value = frameQuery.value.page
    // console.log(`current page: ${currentPage.value}`)
    await getFrames(userId, { cache: options?.cache ?? true })
    frames.value = frames.value.concat(frameList.value)
    pages.value = frameQuery.value.pages
  }

  const more = async (userId: string | undefined): Promise<void> => {
    await getFrames(userId, { cache: false })
  }

  const prev = async (userId: string | undefined): Promise<void> => {
    decrement()
    await more(userId)
    frames.value = frameList.value.concat(frames.value)
  }

  const next = async (userId: string | undefined): Promise<void> => {
    increment()
    await more(userId)
    frames.value = frames.value.concat(frameList.value)
  }

  return {
    frameQuery,
    initFrameQuery,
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
