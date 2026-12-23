import type { Composer } from 'vue-i18n'

import type {
  Frame,
  FrameResource,
  FrameErrorProperty,
  BackendErrorResource,
  BackendErrorsResource,
  QueryApiOptions,
} from '~/types'

export const useFrame = function () {
  const { query, mutation } = useApi()

  const { $i18n } = useNuxtApp()
  const { t } = $i18n as Composer

  const { toDTL, fromDTL } = useDatetime()
  const { copy } = useEntity<Frame, FrameResource>()

  const { toClientTZ, toServerTZ, formatWithTZ } = useTimeZone()
  const { flash, clearFlash } = useFlash()
  const { loggedIn, accountToken, clearAccount } = useAccount()

  const frame: Ref<Frame> = ref<Frame>({
    id: 0,
    user_id: null,
    user_name: '',
    user_image_url: '',
    name: '',
    tag_list: [],
    comment: '',
    creator_name: '',
    shooted_at: '',
    file: null,
    file_url: '',
    file_two_url: '',
    file_three_url: '',
    file_six_url: '',
    preview_url: null,
    private: false,
    created_at: '',
    updated_at: null,
  })

  const file: Ref<File | null | undefined> = computed({
    get() {
      return frame.value.file
    },
    set(value: File | null) {
      frame.value.file = value
    },
  })

  const previewUrl: Ref<string | null | undefined> = computed({
    get() {
      if (!frame.value.file) {
        return `${frame.value.file_three_url}`
      } else {
        return frame.value.preview_url
      }
    },
    set(value: string | null) {
      frame.value.preview_url = value
    },
  })

  const tagList = computed<string[]>({
    get() {
      return frame.value.tag_list
    },
    set(value: string[]) {
      frame.value.tag_list = value
    },
  })

  const shootedAt = computed<string | null>({
    get() {
      return toDTL(frame.value.shooted_at)
    },
    set(value: string | null) {
      frame.value.shooted_at = fromDTL(value)
    },
  })

  const frameId = computed<number | undefined>(() => {
    return frame.value.id
  })

  const upFrameTZ = (frame: Frame): void => {
    frame.shooted_at = toClientTZ(frame.shooted_at)
    frame.created_at = formatWithTZ(frame.created_at, 'YYYY/MM/DD (ddd) HH:mm')
    frame.updated_at = formatWithTZ(frame.updated_at, 'YYYY/MM/DD (ddd) HH:mm')
  }

  const setFrame = ({ from }: { from: FrameResource }): void => {
    copy({ from, to: frame.value })
    upFrameTZ(frame.value)
  }

  const { externalErrors, clearExternalErrors, success } =
    useExternalErrors<FrameErrorProperty>(flash)

  const { backendErrorInfo } = useApiError(flash, { externalErrors, clearAccount })

  const set404Alert = (): void => {
    if (
      backendErrorInfo.value.status == 404 &&
      backendErrorInfo.value.error &&
      (backendErrorInfo.value.error as BackendErrorResource).source == 'Frame'
    ) {
      flash.value.alert = t('backend.error.not_found', { source: t('misc.page') })
    }
  }

  const processing = ref<boolean>(false)

  const refresh = async (): Promise<void> => {}

  const getFrame = async (
    id: string,
    options?: { cache?: boolean },
  ): Promise<{ refresh: (() => Promise<void>) | undefined }> => {
    const url = ref('')

    // console.log(`token: ${account.value.token}`)
    const queryOptions: QueryApiOptions = {
      cache: options?.cache ?? true,
    }

    if (loggedIn.value) {
      url.value = `/frames/${id}/authenticated`
      queryOptions.token = accountToken.value
    } else {
      url.value = `/frames/${id}`
    }

    const {
      token,
      data: frameAttrs,
      error,
      refresh,
    } = await query<FrameResource, BackendErrorsResource>(url.value, queryOptions)

    clearFlash()

    if (error.value) {
      backendErrorInfo.value = error.value

      throw createError({
        status: error.value.status,
        statusText: error.value.message,
        message: flash.value.alert,
      })
    } else if (frameAttrs.value) {
      // console.log(frameAttrs)
      setFrame({ from: frameAttrs.value })
      accountToken.value = token.value
    }

    return { refresh }
  }

  const createFrame = async (): Promise<void> => {
    processing.value = true

    const formData = new FormData()

    if (frame.value.file) formData.append('frame[file]', frame.value.file)
    if (frame.value.name) formData.append('frame[name]', frame.value.name)
    if (frame.value.tag_list) formData.append('frame[tag_list]', frame.value.tag_list.join(','))
    if (frame.value.comment) formData.append('frame[comment]', frame.value.comment)
    if (frame.value.creator_name) formData.append('frame[creator_name]', frame.value.creator_name)
    if (frame.value.shooted_at)
      formData.append('frame[shooted_at]', toServerTZ(frame.value.shooted_at))
    if (frame.value.private) formData.append('frame[private]', frame.value.private.toString())

    // console.log(account.value.token)

    const {
      token,
      data: frameAttrs,
      error,
      pending,
    } = await mutation<FrameResource, BackendErrorsResource>('/frames/', {
      method: 'post',
      body: formData,
      token: accountToken.value,
    })

    clearFlash()
    clearExternalErrors()

    if (error.value) {
      backendErrorInfo.value = error.value
    } else if (frameAttrs.value) {
      frame.value.id = frameAttrs.value.id
      accountToken.value = token.value
    }

    processing.value = pending.value
  }

  const updateFrame = async (): Promise<void> => {
    processing.value = true

    const postData = {
      frame: {
        name: frame.value.name,
        tag_list: frame.value.tag_list.join(','),
        comment: frame.value.comment,
        creator_name: frame.value.creator_name,
        shooted_at: toServerTZ(frame.value.shooted_at),
        private: frame.value.private,
      },
    }

    // console.log(account.value.token)

    const { token, error, pending } = await mutation<FrameResource, BackendErrorsResource>(
      `/frames/${frame.value.id}`,
      {
        method: 'put',
        body: postData,
        token: accountToken.value,
      },
    )

    clearFlash()
    clearExternalErrors()

    if (error.value) {
      backendErrorInfo.value = error.value
    } else {
      accountToken.value = token.value
    }

    processing.value = pending.value
  }

  const deleteFrame = async (): Promise<void> => {
    processing.value = true
    // console.log(frame.id)

    const { token, error, pending } = await mutation<FrameResource, BackendErrorsResource>(
      `/frames/${frame.value.id}`,
      {
        method: 'delete',
        token: accountToken.value,
      },
    )

    clearFlash()

    if (error.value) {
      backendErrorInfo.value = error.value
    } else {
      accountToken.value = token.value
    }

    processing.value = pending.value
  }

  return {
    frame,
    file,
    tagList,
    previewUrl,
    shootedAt,
    frameId,
    externalErrors,
    backendErrorInfo,
    refresh,
    getFrame,
    updateFrame,
    createFrame,
    deleteFrame,
    processing,
    success,
    set404Alert,
    flash,
  }
}

export type UseFrameType = ReturnType<typeof useFrame>
