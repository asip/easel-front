<script lang="ts" setup>
const route = useRoute()

const accountUse = useAccount()
const { account, loggedIn, logout } = accountUse
const { frameQuery, queryItems, current, clearFrameQuery } = useFrameSearch()
const { openModal } = useModal()

const dropdown = useTemplateRef('dropdown')
const { closeDropdown } = useDropdown(dropdown)

provide('accountUse', accountUse)

const onLoginClick = (): void => {
  openModal('#login_modal')
}

const onProfileClick = (): void => {
  closeDropdown()
  openModal('#profile_modal')
}

const onLogoutClick = async (): Promise<void> => {
  await logout()
  if (route.path === '/frames/new' || route.path === '/account/frames') {
    await navigateTo('/')
  } else if (route.path.match(/^\/frames\/\d+\/edit$/)) {
    await navigateTo(`/frames/${route.params.id}`)
  }
  reloadNuxtApp()
}

const onTopPageClick = async (): Promise<void> => {
  clearFrameQuery()
  frameQuery.value.page = 1
  await current({ cache: false })
  await navigateTo({ path: '/', query: queryItems.value })
  // reloadNuxtApp()
}
</script>

<template>
  <ClientOnly>
    <Toaster
      position="top-right"
      expand
      :visible-toasts="9"
      :duration="2000"
      :toast-options="{ style: { background: 'rgba(255, 255, 255, 0.08)' } }"
    />
  </ClientOnly>
  <div class="sticky top-0 drawer drawer-end z-1000 justify-center pointer-events-none">
    <input id="search-sidebar" type="checkbox" class="drawer-toggle" >
    <div class="drawer-content flex flex-col w-100 pointer-events-auto">
      <div class="navbar bg-base-100 shadow rounded-full glass-02">
        <div class="navbar-start pl-5">
          <a href="#" @click.prevent="onTopPageClick"> <i class="icon-palette" /> Easel </a>
        </div>
        <!--<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNavDropdown" aria-controls="navbarNavDropdown" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>-->
        <div class="navbar-center">
          <details v-if="loggedIn" ref="dropdown" class="dropdown">
            <summary>
              <span class="tooltip tooltip-bottom" :data-tip="account.name">
                <img
                  :src="`${account?.image_thumb_url}`"
                  :alt="account.name"
                  class="rounded w-10 h-10 inline"
                >
              </span>
            </summary>
            <ul
              class="dropdown-content menu p-2 shadow bg-base-100 rounded-box w-40 z-999 glass-08"
              @mouseleave="closeDropdown"
            >
              <li>
                <a href="#" class="flex gap-1" @click.prevent="onProfileClick">
                  <i class="icon-circle-user-round" />{{ $t('model.user.model_name') }}
                </a>
              </li>
              <li>
                <NuxtLink to="/account/frames" class="flex gap-1" @click="closeDropdown">
                  <i class="icon-list" />{{ $t('action.user.frame_list') }}
                </NuxtLink>
              </li>
              <li>
                <NuxtLink to="/frames/new" class="flex gap-1" @click="closeDropdown">
                  <i class="icon-image-up" />{{ $t('action.frame.upload') }}
                </NuxtLink>
              </li>
              <li>
                <button type="button" class="flex gap-1" @click="onLogoutClick">
                  <i class="icon-log-out" />{{ $t('action.user.logout') }}
                </button>
              </li>
            </ul>
          </details>
          <a v-else href="#" class="flex gap-1" @click.prevent="onLoginClick">
            <i class="icon-log-in" />{{ $t('action.user.login') }}
          </a>
        </div>
        <div class="navbar-end flex gap-2 pr-5">
          <a href="#" @click.prevent="onTopPageClick"><i class="icon-refresh-cw" /></a>
          <label for="search-sidebar" class="">
            <i class="icon-search" />
          </label>
        </div>
      </div>
    </div>
    <div class="drawer-side">
      <label for="search-sidebar" class="drawer-overlay" />
      <div class="mt-2">
        <SearchBar />
      </div>
    </div>
  </div>
  <AccountLoginModal v-if="!loggedIn" />
  <AccountSignupModal v-if="!loggedIn" />
  <AccountProfileModal v-if="loggedIn" />
  <AccountEditModal v-if="loggedIn" />
  <AccountEmailEditModal v-if="loggedIn && account && !account.social_login" />
  <AccountPasswordEditModal v-if="loggedIn && account && !account.social_login" />
</template>
