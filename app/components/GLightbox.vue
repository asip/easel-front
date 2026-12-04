<script lang="ts" setup>
import GLightbox from 'glightbox'

const { imgUrl, linkUrl, small } = defineProps<{
  imgUrl: string | undefined
  linkUrl: string | undefined
  small: boolean
}>()

/*
let glightbox: typeof GLightbox | undefined = undefined

if (import.meta.client) glightbox = (await import('glightbox')).default
*/
const glightbox = (await import('glightbox')).default

const options = {
  gl: { factory: glightbox, selector: '#image' },
}

const { init, close } = useLightbox(options)

onMounted(async () => {
  await init()
})

onUnmounted(() => {
  close()
})
</script>

<template>
  <NuxtLink v-if="linkUrl" id="image" class="mx-auto" :to="linkUrl">
    <img v-if="small" :src="imgUrl" alt="" class="mx-auto w-25 h-25 object-contain" >
    <img v-else :src="imgUrl" alt="" class="mx-auto max-w-80 max-h-80" >
  </NuxtLink>
  <img v-else-if="small" :src="imgUrl" alt="" class="mx-auto w-25 h-25 object-contain" >
  <img v-else :src="imgUrl" alt="" class="mx-auto max-w-80 max-h-80" >
</template>
