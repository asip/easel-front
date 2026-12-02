import type { User, UserResource, BackendErrorsResource } from '~/types'

export const useUser = function () {
  const { queryApi } = useApi()
  const { copy } = useEntity<User, UserResource>()

  const { flash, clearFlash } = useFlash()

  const { backendErrorInfo } = useApiError(flash)

  const user = ref<User>({
    name: '',
    email: '',
    token: null,
    id: null,
    image: null,
    image_thumb_url: '',
    image_one_url: '',
    image_three_url: '',
    preview_url: null,
    password: '',
    password_confirmation: '',
    profile: '',
    time_zone: '',
    social_login: false,
  })

  const getUser = async (id: string): Promise<void> => {
    const { data: userAttrs, error } = await queryApi<UserResource, BackendErrorsResource>(
      `/users/${id}`,
    )

    clearFlash()

    if (error.value) {
      backendErrorInfo.value = error.value
    } else if (userAttrs.value) {
      // console.log(userAttrs)
      setUser({ from: userAttrs.value })
    }
  }

  const setUser = ({ from }: { from: UserResource }): void => {
    copy({ from, to: user.value })
  }

  return { user, getUser }
}
