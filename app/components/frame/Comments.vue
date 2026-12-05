<script setup lang="ts">
import type { Frame } from '~/types'

const frame = defineModel<Frame>()

const { getComments } = useComments()

const frameId = frame.value?.id
// console.log(frameId)

await getComments(frameId)
</script>

<template>
  <div class="mt-2 overflow-x-auto">
    <FrameCommentList />
    <FrameCommentNewForm :frame-id="frameId" />
  </div>
</template>
