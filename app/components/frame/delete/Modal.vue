<script setup lang="ts">
import type { BackendErrorResource } from '~/types'

const { closeModal } = useModal()
const { sonners } = useFlashSonner()
const { loggedIn, account } = useAccount()
const { frame, deleteFrame, backendErrorInfo, set404Alert, success, flash, processing } = inject(
  'frameUse',
) as UseFrameType

const onDeleteClick = async (): Promise<void> => {
  await deleteFrame()
  set404Alert()
  sonners.value = flash.value

  if (success.value) {
    await navigateTo('/')
  } else {
    await redirect404()
  }
}

const redirect404 = async (): Promise<void> => {
  if (
    backendErrorInfo.value.status == 404 &&
    backendErrorInfo.value.error &&
    (backendErrorInfo.value.error as BackendErrorResource).source == 'Frame'
  ) {
    await navigateTo('/')
  }
}

const onCloseClick = (): void => {
  closeModal('#delete_frame_modal')
}
</script>

<template>
  <ConfirmModal
    v-if="loggedIn && frame?.user_id == account.id"
    id="delete_frame_modal"
    :disabled="processing"
    @click="onDeleteClick"
    @click-close="onCloseClick"
  >
    <template #message>
      {{ $t('action.modal.delete.message') }}
    </template>
    <template #label>
      {{ $t('action.model.delete') }}
    </template>
  </ConfirmModal>
</template>
