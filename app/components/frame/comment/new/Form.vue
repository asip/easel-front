<script setup lang="ts">
import type { BackendErrorResource } from '~/types'

const { sonners } = useFlashSonner()
const { loggedIn, account } = useAccount()
const {
  comment,
  body,
  externalErrors,
  backendErrorInfo,
  processing,
  success,
  set404Alert,
  flash,
  createComment,
} = useComment()
const { getComments } = useComments()

const { frameId } = defineProps<{ frameId: number | undefined }>()

const { commentSchema } = useCommentSchemas()

const { r$ } = useRegleI18n(comment, commentSchema, { externalErrors })

const editor = useTemplateRef('editor')

comment.value.frame_id = frameId

const onCreateClick = async (): Promise<void> => {
  r$.$touch()
  r$.$clearExternalErrors()
  r$.$reset()
  const { valid } = await r$.$validate()

  // console.log(r$.body.$invalid)
  // console.log(r$..$invalid)
  // console.log(r$.$error)
  // console.log(r$.$errors)
  // console.log(comment.body)

  if (valid) {
    await createComment()
    set404Alert()
    sonners.value = flash.value
    if (success.value) {
      comment.value.body = ''
      editor.value?.focus()
      r$.$touch()
      r$.$reset()
      await getComments(frameId, { cache: false })
    } else {
      redirect404()
    }
  }
}

const redirect404 = async (): Promise<void> => {
  if (
    backendErrorInfo.value.status == 404 &&
    backendErrorInfo.value.error &&
    (backendErrorInfo.value.error as BackendErrorResource).source == 'Frame'
  ) {
    await navigateTo(`/frames/${frameId}`)
    globalThis.setTimeout(() => {
      reloadNuxtApp()
    }, 2000)
  }
}
</script>

<template>
  <div v-if="loggedIn" class="flex justify-center">
    <div class="card bg-base-100 shadow rounded-[20px] ml-2 mr-2 mb-2 w-full sm:w-9/10">
      <div class="card-body">
        <div class="leading-8.75">
          <div class="flex justify-start items-center gap-1">
            <div class="avatar w-5 h-5">
              <img
                :src="`${account.image_thumb_url}`"
                :alt="account.name"
                class="rounded w-5 h-5"
                decoding="async"
              >
            </div>
            <div class="badge badge-outline badge-accent rounded-full">
              {{ account.name }}
            </div>
          </div>
        </div>
        <form>
          <div class="flex justify-center wrap-break-word">
            <div class="w-full rounded-[10px] editor-border">
              <Editor ref="editor" v-model="body" />
            </div>
          </div>
          <div class="flex justify-between w-full mt-1">
            <div>
              <DisplayMessages :messages="r$.$errors.body" />
            </div>
            <div>
              <button
                type="button"
                class="btn btn-outline btn-primary"
                :disabled="processing"
                @click="onCreateClick"
              >
                {{ $t('action.comment.post') }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
