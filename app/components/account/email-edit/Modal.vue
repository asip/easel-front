<script setup lang="ts">
const { openModal, closeModal } = useModal()
const { loggedIn, account } = inject('accountUse') as UseAccountType

const form = useTemplateRef('form')

const onBackClick = (): void => {
  form.value?.clearForm()
  closeModal('#edit_email_modal')
  openModal('#profile_modal')
}
</script>

<template>
  <dialog v-if="loggedIn && account && !account.social_login" id="edit_email_modal" class="modal">
    <div class="modal-box rounded-[20px] divide-y divide-gray-200">
      <div class="flex justify-start mb-2">
        <a href="#" class="mr-1" @click.prevent="onBackClick">
          <i class="icon-circle-chevron-left text-accent hover:text-primary" />
        </a>
        {{ $t('action.user.edit_email') }}
      </div>
      <div class="flex justify-center border border-white">
        <UserEditEmail ref="form" />
      </div>
    </div>
  </dialog>
</template>
