import Tagify from '@yaireo/tagify'

export interface AutocompleteTagsType {
  list: Ref<string[] | undefined>
  filterBy?: (name: string, { signal }: { signal: AbortSignal }) => Promise<void>
}

export type TagifyOptions = Tagify.TagifySettings & {
  autocompleteTags?: AutocompleteTagsType
}

export const useTagify = function (
  el: Ref<HTMLInputElement | HTMLTextAreaElement | null>,
  tagList: Ref<string[] | undefined>,
  options: TagifyOptions,
) {
  const autocompleteTags = options.autocompleteTags
  if (options.autocompleteTags) delete options.autocompleteTags

  const autocompleteList = autocompleteTags?.filterBy
    ? [...(autocompleteTags.list.value ?? [])]
    : []

  let tagify: Tagify | null = null
  let controller: AbortController

  const tags = customRef<string[] | undefined>(() => {
    return {
      get() {
        return tagify?.value.map((v) => v.value)
      },
      set(value: string[] | undefined) {
        tagify?.loadOriginalValues(value ?? [])
      },
    }
  })

  const autocomplete = customRef<string[] | Tagify.TagData[], string>(() => {
    return {
      get() {
        return tagify?.whitelist ?? []
      },
      set(value: string) {
        if (tagify) tagify.whitelist = autocompleteTags?.list.value ?? []
        tagify?.loading(false).dropdown.show(value)
      },
    }
  })

  const init = (): void => {
    if (!el.value) return

    tagify = new Tagify(el.value, options)

    builtInEvents()
    extensions(tagify)
  }

  let extensions: (tagify: Tagify) => void = () => undefined

  const extend = (func: (tagify: Tagify) => void): void => {
    extensions = func
  }

  const builtInEvents = (): void => {
    tagify?.on('input', (ev) => onInput(ev))

    tagify?.on('add', () => {
      tagList.value = tags.value
    })
    tagify?.on('remove', () => {
      tagList.value = tags.value
    })
  }

  const onInput = async (ev: CustomEvent): Promise<void> => {
    const value = ev.detail.value as string
    if (tagify) tagify.whitelist = []

    if (autocompleteTags?.filterBy) {
      controller?.abort()
      controller = new AbortController()

      await autocompleteTags.filterBy(value, { signal: controller.signal })
    } else {
      if (autocompleteTags?.list !== undefined)
        autocompleteList.filter((tag) => tag.indexOf(value) == 0)
    }
    autocomplete.value = value
  }

  const close = (): void => {
    if (!tagify) return

    tagify.destroy()
    tagify = null
  }

  return { tags, init, extend, close }
}
