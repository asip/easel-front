<script lang="ts" setup>
import { VueDatePicker } from '@vuepic/vue-datepicker'

import { format, parse } from '@formkit/tempo'

const { locale } = useLocale()
const { frameQuery, queryItems, qItems, current, clearFrameQuery } = useFrameSearch()
const { searchSchema } = useFrameSchemas()

const { r$ } = useRegleI18n(frameQuery.value.items, searchSchema)

const dateWord = computed<Date | null>({
  get() {
    try {
      return frameQuery.value.items.word
        ? parse(frameQuery.value.items.word, 'YYYY/MM/DD', locale.value)
        : null
    } catch {
      return null
    }
  },
  set(value: Date | null) {
    frameQuery.value.items.word = value ? format(value, 'YYYY/MM/DD', locale.value) : ''
  },
})

const onSearchClick = async (): Promise<void> => {
  const { valid } = await r$.$validate()

  if (valid) {
    r$.$reset()
    frameQuery.value.page = 1
    await current({ cache: false })
    await navigateTo({ path: '/', query: queryItems.value })
  }
}

const onClearClick = async (): Promise<void> => {
  r$.$reset()
  if (Object.keys(qItems.value).length) {
    dateWord.value = null
    clearFrameQuery()
    frameQuery.value.page = 1
    await current({ cache: false })
    await navigateTo({ path: '/', query: queryItems.value })
  }
}
</script>

<template>
  <div class="card bg-base-100 min-h-full w-100 p-4 glass-008">
    <div class="card-block">
      <div class="flex justify-center mb-2 mx-auto w-70">
        <client-only>
          <vue-date-picker
            v-model="dateWord"
            :time-config="{ enableTimePicker: false }"
            class="centered-datepicker"
            inline
            position="center"
            auto-apply
          />
        </client-only>
      </div>
      <form>
        <div class="flex justify-center">
          <table class="table table-bordered table-rounded table-fixed">
            <tbody>
              <tr class="hidden">
                <td />
                <td />
              </tr>
              <tr>
                <td colspan="2">
                  <div
                    class="tooltip tooltip-top"
                    :data-tip="$t('component.tag_search.placeholder')"
                  >
                    <input
                      v-model="frameQuery.items.word"
                      type="text"
                      placeholder=""
                      class="input w-80"
                    >
                  </div>
                  <DisplayMessages :messages="r$.$errors.word" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex justify-center">
          <table class="table table-bordered table-rounded table-fixed">
            <tbody>
              <tr>
                <td class="w-[9em]">
                  <label for="search_frame_name">{{ $t('model.frame.name') }}：</label>
                </td>
                <td>
                  <input
                    id="search_frame_name"
                    v-model="frameQuery.items.frame_name"
                    type="text"
                    placeholder=""
                    class="input w-50"
                  >
                  <DisplayMessages :messages="r$.$errors.frame_name" />
                </td>
              </tr>
              <tr>
                <td>
                  <label for="search_tag_name">{{ $t('component.tag_search.tag_name') }}：</label>
                </td>
                <td>
                  <input
                    id="search_tag_name"
                    v-model="frameQuery.items.tag_name"
                    type="text"
                    placeholder=""
                    class="input w-50"
                  >
                  <DisplayMessages :messages="r$.$errors.tag_name" />
                </td>
              </tr>
              <tr>
                <td>
                  <label for="search_user_name">{{ $t('component.tag_search.user_name') }}：</label>
                </td>
                <td>
                  <input
                    id="search_user_name"
                    v-model="frameQuery.items.user_name"
                    type="text"
                    placeholder=""
                    class="input w-50"
                  >
                  <DisplayMessages :messages="r$.$errors.user_name" />
                </td>
              </tr>
              <tr>
                <td class="wrap-break-word">
                  <label for="search_creator_name">{{ $t('model.frame.creator_name') }}：</label>
                </td>
                <td>
                  <input
                    id="search_creator_name"
                    v-model="frameQuery.items.creator_name"
                    type="text"
                    placeholder=""
                    class="input w-50"
                  >
                  <DisplayMessages :messages="r$.$errors.creator_name" />
                </td>
              </tr>
              <tr>
                <td>
                  <label for="search_date">{{ $t('component.tag_search.date') }}：</label>
                </td>
                <td>
                  <div
                    class="tooltip tooltip-bottom"
                    :data-tip="$t('component.tag_search.placeholder_date')"
                  >
                    <input
                      id="search_date"
                      v-model="frameQuery.items.date"
                      type="date"
                      class="input w-50"
                    >
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex justify-center gap-2 mt-2">
          <button type="button" class="btn btn-outline btn-primary" @click="onSearchClick">
            {{ $t('component.tag_search.search') }}
          </button>
          <button type="button" class="btn btn-outline btn-warning" @click="onClearClick">
            {{ $t('component.tag_search.clear') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.centered-datepicker {
  display: block;
  margin-left: auto;
  margin-right: auto;
  --dp-border-radius: 10px;
}
</style>
