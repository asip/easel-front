<script setup lang="ts">
import { usePopover } from '~/composables/ui/popover'

const { openModal } = useModal()
const { openPopover, supported } = usePopover()

const route = useRoute()
const { id } = route.params
const frameId = id?.toString()

const { loggedIn, account } = useAccount()
const frameUse = useFrame()
const { frame, getFrame } = frameUse

const { redirectTo } = usePrevPage()
const { current, queryItems } = useFrameSearch()

const { refItems } = useRefCookie()

provide('frameUse', frameUse)

await getFrame(`${frameId}`)

const onPageBack = async (): Promise<void> => {
  if (!refItems.value?.from) {
    await current({ cache: false })
    await navigateTo({ path: '/', query: queryItems.value })
  } else {
    await redirectTo({ current: route.path, fallback: '/' })
  }
}

const onNameClick = (): void => {
  openModal('#frame_profile_modal')
}

const onUserNameClick = async (): Promise<void> => {
  refItems.value = { from: 'frame' }
  await navigateTo({ path: `/users/${frame.value?.user_id}` })
}

const onDeleteClick = (): void => {
  if (supported) {
    openPopover('#delete_frame_popover')
  } else {
    openModal('#delete_frame_modal')
  }
}
</script>

<template>
  <div class="flex flex-col md:flex-row h-[calc(100vh-5rem)] overflow-hidden">
    <div class="md:w-1/2 md:overflow-x-auto">
      <div class="flex justify-center">
        <div class="card bg-base-100 shadow rounded-[20px] ml-2 mr-2 mt-2 mb-2 w-full sm:w-9/10">
          <div class="relative">
            <div class="flex justify-between items-center pl-4 pr-4 pt-1 pb-1">
              <div class="flex gap-1 curspr-poineter z-0">
                <span @click="onPageBack">
                  <i class="icon-circle-chevron-left text-accent hover:text-primary" />
                </span>
                <NuxtLink
                  v-if="loggedIn && frame?.user_id == account.id"
                  :to="`/frames/${frame?.id}/edit`"
                >
                  <i class="icon-pencil text-accent hover:text-primary" />
                </NuxtLink>
                <!-- Button trigger modal -->
                <button
                  v-if="loggedIn && frame?.user_id == account.id"
                  type="button"
                  class="btn-icon-local anchor-right-center"
                  @click="onDeleteClick"
                >
                  <i class="icon-circle-x text-accent hover:text-primary" />
                </button>
              </div>
              <div class="curspr-poineter z-0">
                <span class="tooltip tooltip-left z-[9999]" :data-tip="frame.user_name">
                  <NuxtLink class="avatar" @click="onUserNameClick">
                    <div class="w-5 h-5">
                      <img
                        :src="`${frame.user_image_url}`"
                        :alt="frame.user_name"
                        class="rounded"
                      >
                    </div>
                  </NuxtLink>
                </span>
              </div>
            </div>
          </div>
          <div
            class="absolute inset-0 bg-opacity-0 flex justify-center items-center z-10 pointer-events-none"
          >
            <NuxtLink
              class="flex justify-center hover:text-primary link pt-1 pb-1 pointer-events-auto"
              @click="onNameClick"
            >
              {{ frame?.name }}
            </NuxtLink>
          </div>
        </div>
      </div>
      <div class="flex justify-center">
        <FrameDetail v-model="frame" />
      </div>
      <ClientOnly>
        <FrameDeletePopover v-if="supported" />
        <FrameDeleteModal v-if="!supported" />
      </ClientOnly>
    </div>
    <FrameComments v-model="frame" />
  </div>
</template>

<style>
.btn-icon-local {
  padding: 0;
  background: none;
  border: none;
}
</style>
