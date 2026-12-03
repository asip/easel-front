<script setup lang="ts">
import type { BackendErrorResource } from '~/types'

const route = useRoute()

const { sonners } = useFlashSonner()
const { redirectTo } = usePrevPage()
const { loggedIn } = useAccount()
const {
  frame,
  tagList,
  shootedAt,
  updateFrame,
  externalErrors,
  backendErrorInfo,
  set404Alert,
  refresh,
  processing,
  success,
  flash,
} = inject('frameUse') as UseFrameType
const { editFrameSchema } = useFrameSchemas()

const { r$ } = useRegleI18n(frame, editFrameSchema, { externalErrors })

// console.log(frame)
// console.log(frame.tag_list)

const onEditClick = async (): Promise<void> => {
  const { valid } = await r$.$validate()

  // console.log(frame)
  if (valid) {
    await updateFrame()
    set404Alert()
    sonners.value = flash.value
    if (success.value) {
      await refresh()
      await redirectTo({ current: route.path, fallback: `/frames/${frame?.value.id}` })
    } else if (!loggedIn.value) {
      await redirectTo({ current: route.path, fallback: `/frames/${frame?.value.id}` })
    } else {
      await redirect404()
    }
  }
}

const redirect404 = async (): Promise<void> => {
  if (
    backendErrorInfo.value.status == 404 &&
    backendErrorInfo.value.error &&
    (backendErrorInfo.value.error as BackendErrorResource).source == 'Frame'
  ) {
    await navigateTo(`/frames/${frame?.value.id}`)
    globalThis.setTimeout(() => {
      reloadNuxtApp()
    }, 2000)
  }
}
</script>

<template>
  <form>
    <div class="flex justify-center">
      <table class="table table-bordered table-rounded table-fixed">
        <tbody>
          <tr>
            <td class="w-[10em]">
              <label for="frame_name">{{ $t('model.frame.name') }}：</label>
            </td>
            <td>
              <input
                id="frame_name"
                v-model="frame.name"
                type="text"
                placeholder=""
                class="input"
              >
              <DisplayMessages :messages="r$.$errors.name" />
            </td>
          </tr>
          <tr>
            <td>
              <label for="tag_list">{{ $t('model.frame.tag_list') }}：</label>
            </td>
            <td>
              <TagEditor v-model="tagList" />
              <DisplayMessages :messages="r$.tag_list.$self.$errors" />
            </td>
          </tr>
          <tr>
            <td class="wrap-break-word">
              <label for="frame_creator_name">{{ $t('model.frame.creator_name') }}：</label>
            </td>
            <td>
              <input
                id="frame_creator_name"
                v-model="frame.creator_name"
                type="text"
                placeholder=""
                class="input"
              >
              <DisplayMessages :messages="r$.$errors.creator_name" />
            </td>
          </tr>
          <tr>
            <td>
              <label for="frame_shooted_at">{{ $t('model.frame.shooted_at') }}：</label>
            </td>
            <td>
              <input
                id="frame_shooted_at"
                v-model="shootedAt"
                type="datetime-local"
                class="input"
              >
            </td>
          </tr>
          <tr>
            <td>{{ $t('model.frame.comment') }}：</td>
            <td class="wrap-break-word">
              <div class="rounded-[10px] editor-border">
                <Editor v-model="frame.comment" />
              </div>
            </td>
          </tr>
          <tr>
            <td>
              <label for="frame_private">{{ $t('model.frame.private') }}：</label>
            </td>
            <td>
              <input id="frame_private" v-model="frame.private" type="checkbox" class="checkbox" >
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="flex justify-end pt-2">
      <button
        type="button"
        class="btn btn-outline btn-primary"
        :disabled="processing"
        @click="onEditClick"
      >
        {{ $t('action.model.update') }}
      </button>
    </div>
  </form>
</template>
