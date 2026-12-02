import { required, minLength, maxLength, maxFileSize } from '@regle/rules'

import { maxTagArrayLength, maxTagLength } from '~/lib/validation/regle/rules'

export const useFrameSchemas = () => {
  const newFrameSchema = {
    file: { required, maxFileSize: maxFileSize(5 * 1024 * 1024) },
    name: {
      required,
      minLength: minLength(1),
      maxLength: maxLength(30),
    },
    tag_list: {
      maxTagArrayLength: maxTagArrayLength(5),
      maxTagLength: maxTagLength(10),
    },
    creator_name: {
      maxLength: maxLength(40),
    },
  }

  const editFrameSchema = {
    name: {
      required,
      minLength: minLength(1),
      maxLength: maxLength(30),
    },
    tag_list: {
      maxTagArrayLength: maxTagArrayLength(5),
      maxTagLength: maxTagLength(10),
    },
    creator_name: {
      maxLength: maxLength(40),
    },
  }

  const searchSchema = {
    word: { maxLength: maxLength(40) },
    frame_name: { maxLength: maxLength(30) },
    tag_name: { maxLength: maxLength(10) },
    user_name: { maxLength: maxLength(40) },
    creator_name: { maxLength: maxLength(40) },
  }

  return { newFrameSchema, editFrameSchema, searchSchema }
}
