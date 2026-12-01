export default defineNuxtPlugin((_nuxtApp) => {
  const api = createFetch()
  return {
    provide: {
      api,
    },
  }
})
