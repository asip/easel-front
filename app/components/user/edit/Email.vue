<script setup lang="ts">
const { sonners } = useSonners()
const { openModal, closeModal } = useModal()
const { loggedIn, account, user, updateEmail, externalErrors, processing, success, flash } = inject(
  'accountUse',
) as UseAccountType
const { emailSchema } = useAccountSchemas(user.value)

const { r$ } = useRegleI18n(user, emailSchema, { externalErrors })

const onUpdateClick = async (): Promise<void> => {
  const { valid } = await r$.$validate()

  if (valid) {
    await updateEmail()
    sonners.value = flash.value
    if (success.value) {
      user.value.current_password = ''
      closeModal('#edit_email_modal')
      openModal('#profile_modal')
    } else if (!loggedIn.value) {
      user.value.current_password = ''
      closeModal('#edit_email_modal')
    }
  }
}

const clearForm = (): void => {
  user.value.current_password = ''
  r$.$reset()
}

defineExpose({ clearForm })
</script>

<template>
  <form>
    <div class="flex justify-center">
      <table class="table table-bordered table-rounded">
        <tbody>
          <tr v-if="!account.social_login">
            <td class="w-[12em]">
              <label for="user_current_password">{{ $t('model.user.current_password') }}：</label>
            </td>
            <td>
              <input
                id="user_current_password"
                v-model="user.current_password"
                type="password"
                placeholder=""
                autocomplete="current-password"
                class="input"
              >
              <DisplayMessages :messages="r$.$errors.current_password" />
            </td>
          </tr>
          <tr v-if="!user.social_login">
            <td>
              <label for="user_email">{{ $t('model.user.email') }}：</label>
            </td>
            <td>
              <input
                id="user_email"
                v-model="user.email"
                type="email"
                placeholder=""
                autocomplete="email"
                class="input"
              >
              <DisplayMessages :messages="r$.$errors.email" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="flex justify-center mt-2">
      <div class="flex justify-end w-120">
        <button
          type="button"
          class="btn btn-outline btn-primary"
          :disabled="processing"
          @click="onUpdateClick"
        >
          {{ $t('action.model.create') }}
        </button>
      </div>
    </div>
  </form>
</template>
