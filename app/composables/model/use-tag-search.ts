import type { TagsResource, BackendErrorsResource, QueryApiOptions } from '~/types'

export const useTagSearch = function () {
  const { queryApi } = useApi()

  const { flash, clearFlash } = useFlash()
  const { backendErrorInfo } = useApiError(flash)

  const list = ref<string[]>([])

  const { accountToken } = useAccount()

  const filterBy = async (name: string, { signal }: { signal: AbortSignal }): Promise<void> => {
    const options: QueryApiOptions = {
      query: { q: name },
      token: accountToken.value,
      signal,
      cache: false,
    }

    const { token, data, error } = await queryApi<TagsResource, BackendErrorsResource>(
      '/tags/search',
      options,
    )

    clearFlash()

    if (error.value) {
      backendErrorInfo.value = error.value
      list.value = []
    } else if (data.value) {
      const { tags } = data.value
      // console.log(frameList
      list.value = tags
      accountToken.value = token.value
    }
  }

  return { list, filterBy }
}
