import type { FollowingResource, BackendErrorsResource } from '~/types'

export const useFollow = function () {
  const { queryApi, mutationApi } = useApi()

  const { flash, clearFlash } = useFlash()
  const { accountToken, clearAccount } = useAccount()

  const { backendErrorInfo, off } = useApiError(flash, { clearAccount })

  const following: Ref<boolean> = ref<boolean>(false)

  const isFollowing = async (userId: string): Promise<void> => {
    const { token, data, error } = await queryApi<FollowingResource, BackendErrorsResource>(
      `/account/following/${userId}`,
      {
        token: accountToken.value,
      },
    )

    // clearFlash()

    if (error.value) {
      off.value = true
      backendErrorInfo.value = error.value
    } else if (data.value) {
      const { following: followingValue } = data.value

      if (followingValue != null && followingValue !== undefined) following.value = followingValue
      accountToken.value = token.value
    }
  }

  const follow = async (userId: number | null): Promise<void> => {
    const { token, error } = await mutationApi<FollowingResource, BackendErrorsResource>(
      `/users/${userId}/follower_relationships`,
      {
        method: 'post',
        token: accountToken.value,
      },
    )

    clearFlash()

    if (error.value) {
      backendErrorInfo.value = error.value
    } else {
      accountToken.value = token.value
    }

    following.value = true
  }

  const unfollow = async (userId: number | null): Promise<void> => {
    const { token, error } = await mutationApi<FollowingResource, BackendErrorsResource>(
      `/users/${userId}/follower_relationships`,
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

    following.value = false
  }

  return {
    following,
    follow,
    unfollow,
    isFollowing,
    flash,
  }
}
