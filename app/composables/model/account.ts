import type { CredentialResponse } from 'vue3-google-signin'
import type { User, UserResource, UserErrorProperty, BackendErrorsResource } from '~/types'

interface LoginForm {
  email: string
  password: string
}

export const useAccount = function () {
  const { query, mutation } = useApi()

  const { empty2p, p2empty } = useTiptapUtil()
  const { copy } = useEntity<User, UserResource>()

  const { timeZone } = useTimeZone()
  const { flash, clearFlash } = useFlash()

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

  const image: Ref<File | null | undefined> = computed({
    get() {
      return user.value.image
    },
    set(value: File | null) {
      user.value.image = value
    },
  })

  const previewUrl: Ref<string | null | undefined> = computed({
    get() {
      if (!user.value.image) {
        return `${user.value.image_three_url}`
      } else {
        return user.value.preview_url
      }
    },
    set(value: string | null) {
      user.value.preview_url = value
    },
  })

  const profile = computed<string>({
    get() {
      return empty2p(user.value.profile)
    },
    set(value: string | undefined) {
      user.value.profile = p2empty(value)
    },
  })

  const initTimeZone = (): void => {
    // console.log(user.value.time_zone)
    user.value.time_zone = user.value.time_zone ? timeZone.value.client : user.value.time_zone
    // console.log(user.value.time_zone)
  }

  const clearProfile = (): void => {
    user.value.id = null
    user.value.name = ''
    user.value.email = ''
    user.value.token = null
    user.value.image = null
    user.value.profile = ''
    user.value.image_thumb_url = ''
    user.value.image_one_url = ''
    user.value.image_three_url = ''
    user.value.preview_url = null
    user.value.password = ''
    user.value.password_confirmation = ''
    user.value.social_login = false
  }

  const account = useState<User>('account', () => {
    return {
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
    }
  })

  const { accessToken } = useTokenCookie()

  const accountToken = computed({
    get() {
      return accessToken.value
    },
    set(value: string | null | undefined) {
      if (value) {
        account.value.token = value
        if (account.value.token !== accessToken.value) accessToken.value = account.value.token
      }
    },
  })

  const setAccount = ({ from, to }: { from?: UserResource; to?: User }): void => {
    if (from) {
      copy({ from, to: account.value })
    } else if (to) {
      copy({ from: account.value, to })
    }
  }

  const clearAccount = (): void => {
    account.value.id = null
    account.value.name = ''
    account.value.email = ''
    account.value.token = null
    account.value.time_zone = ''
    account.value.image_thumb_url = null
    account.value.image_one_url = null
    account.value.image_three_url = null
    account.value.social_login = false

    accessToken.value = null
  }

  const loggedIn = computed<boolean>(() => {
    return !!account.value.id
  })

  const { externalErrors, clearExternalErrors, success } =
    useExternalErrors<UserErrorProperty>(flash)

  const { backendErrorInfo } = useApiError(flash, { externalErrors, clearAccount })

  const loginForm = ref<LoginForm>({
    email: '',
    password: '',
  })

  const clearLoginForm = (): void => {
    loginForm.value.email = ''
    loginForm.value.password = ''
  }

  const processing = ref<boolean>(false)

  const signup = async (): Promise<void> => {
    processing.value = true
    // console.log(user.image)

    const formData = new FormData()

    if (user.value.image) formData.append('user[image]', user.value.image)
    formData.append('user[name]', user.value.name)
    formData.append('user[email]', user.value.email)
    formData.append('user[password]', user.value.password)
    formData.append('user[password_confirmation]', user.value.password_confirmation)
    formData.append('user[profile]', user.value.profile)
    formData.append('user[time_zone]', user.value.time_zone)

    const { error, pending } = await mutation<UserResource, BackendErrorsResource>('/users/', {
      method: 'post',
      body: formData,
    })

    clearFlash()
    clearExternalErrors()

    if (error.value) backendErrorInfo.value = error.value

    processing.value = pending.value
  }

  const authenticate = async (): Promise<void> => {
    account.value.token = accessToken.value
    // console.log(account.value.token)

    if (account.value.token) {
      const {
        token,
        data: userAttrs,
        error,
      } = await query<UserResource, BackendErrorsResource>('/account/profile', {
        token: accessToken.value,
        fresh: true,
      })

      clearFlash()

      if (error.value) {
        backendErrorInfo.value = error.value
      } else if (userAttrs.value) {
        // console.log(userAttrs)
        setAccount({ from: userAttrs.value })
        accountToken.value = token.value
      }
    }
  }

  const login = async (): Promise<void> => {
    const postData = {
      user: {
        email: loginForm.value.email,
        password: loginForm.value.password,
      },
    }

    const {
      token,
      data: userAttrs,
      error,
    } = await mutation<UserResource, BackendErrorsResource>('/sessions/', {
      method: 'post',
      body: postData,
    })

    // console.log(token.value)

    clearFlash()
    clearExternalErrors()

    if (error.value) {
      backendErrorInfo.value = error.value
    } else if (userAttrs.value) {
      setAccount({ from: userAttrs.value })
      accountToken.value = token.value
      // console.log(account.value)
    }
  }

  const loginWithGoogle = async (response: CredentialResponse): Promise<void> => {
    const postData = {
      provider: 'google',
      credential: response.credential,
    }

    const {
      token,
      data: userAttrs,
      error,
    } = await mutation<UserResource, BackendErrorsResource>('/oauth/sessions/', {
      method: 'post',
      body: postData,
    })

    // console.log(token.value)

    clearFlash()

    if (error.value) {
      backendErrorInfo.value = error.value
    } else if (userAttrs.value) {
      setAccount({ from: userAttrs.value })
      accessToken.value = token.value
      // console.log(account.value)
    }
  }

  const updateProfile = async (): Promise<void> => {
    processing.value = true
    // console.log(user.image)

    const formData = new FormData()

    if (user.value.image) formData.append('user[image]', user.value.image)
    formData.append('user[name]', user.value.name)
    formData.append('user[email]', user.value.email)
    formData.append('user[profile]', user.value.profile)
    formData.append('user[time_zone]', user.value.time_zone)

    // console.log(user.value.token)

    const {
      token,
      data: userAttrs,
      error,
      pending,
    } = await mutation<UserResource, BackendErrorsResource>('/account/profile/', {
      method: 'put',
      body: formData,
      token: accessToken.value,
    })

    // console.log(data)
    // console.log(errors)

    clearFlash()
    clearExternalErrors()

    if (error.value) {
      backendErrorInfo.value = error.value
    } else if (userAttrs.value) {
      setAccount({ from: userAttrs.value })
      accessToken.value = token.value
    }

    processing.value = pending.value
  }

  const updateEmail = async (): Promise<void> => {
    processing.value = true
    // console.log(user.image)

    const formData = {
      user: {
        current_password: user.value.current_password,
        email: user.value.email,
      },
    }

    // console.log(user.value.token)

    const {
      token,
      data: userAttrs,
      error,
      pending,
    } = await mutation<UserResource, BackendErrorsResource>('/account/email/', {
      method: 'put',
      body: formData,
      token: accessToken.value,
    })

    // console.log(data)
    // console.log(errors)

    clearFlash()
    clearExternalErrors()

    if (error.value) {
      backendErrorInfo.value = error.value
    } else if (userAttrs.value) {
      setAccount({ from: userAttrs.value })
      accessToken.value = token.value
    }

    processing.value = pending.value
  }

  const updatePassword = async (): Promise<void> => {
    processing.value = true
    // console.log(user.image)

    const formData = {
      user: {
        current_password: user.value.current_password,
        password: user.value.password,
        password_confirmation: user.value.password_confirmation,
      },
    }

    // console.log(user.value.token)

    const {
      token,
      data: userAttrs,
      error,
      pending,
    } = await mutation<UserResource, BackendErrorsResource>('/account/password/', {
      method: 'put',
      body: formData,
      token: accessToken.value,
    })

    // console.log(data)
    // console.log(errors)

    clearFlash()
    clearExternalErrors()

    if (error.value) {
      backendErrorInfo.value = error.value
    } else if (userAttrs.value) {
      setAccount({ from: userAttrs.value })
      accessToken.value = token.value
    }

    processing.value = pending.value
  }

  const logout = async (): Promise<void> => {
    const { error } = await mutation<UserResource, BackendErrorsResource>('/sessions/logout', {
      method: 'delete',
      token: accessToken.value,
    })

    clearFlash()

    if (error.value) {
      backendErrorInfo.value = error.value
    } else {
      clearAccount()
    }
  }

  const deleteAccount = async (): Promise<void> => {
    processing.value = true

    const {
      data: userAttrs,
      error,
      pending,
    } = await mutation<UserResource, BackendErrorsResource>('/account', {
      method: 'delete',
      token: accessToken.value,
    })

    clearFlash()

    if (error.value) {
      backendErrorInfo.value = error.value
    } else if (userAttrs.value) {
      clearAccount()
    }

    processing.value = pending.value
  }

  return {
    account,
    accountToken,
    setAccount,
    clearAccount,
    user,
    image,
    previewUrl,
    profile,
    initTimeZone,
    clearProfile,
    loggedIn,
    loginForm,
    clearLoginForm,
    externalErrors,
    clearExternalErrors,
    signup,
    authenticate,
    updateProfile,
    updateEmail,
    updatePassword,
    login,
    loginWithGoogle,
    logout,
    deleteAccount,
    processing,
    success,
    flash,
  }
}

export type UseAccountType = ReturnType<typeof useAccount>
