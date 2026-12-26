/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
/* DO NOT MODIFY IT BECAUSE IT COULD BE REWRITTEN AT ANY TIME. */
/* One change is ours (ADR-0030): POST brings an earlier version back as a draft. tests/integration/restore.int.test.ts
   fails if a new version of Payload writes this file again without it. */
import config from '@payload-config'
import '@payloadcms/next/css'
import {
  REST_DELETE,
  REST_GET,
  REST_OPTIONS,
  REST_PATCH,
  REST_POST,
  REST_PUT,
} from '@payloadcms/next/routes'
import { getPayload } from 'payload'

import { askingForADraft, restoreGlobalAsDraft, restoreOf } from '@/server/restore'

export const GET = REST_GET(config)
const post = REST_POST(config)
export const POST: typeof post = async (request, context) => {
  const restore = restoreOf(new URL(request.url).pathname)
  if (!restore) return post(request, context)
  if (restore.global) return restoreGlobalAsDraft(await getPayload({ config }), request.headers, restore)
  return post(askingForADraft(request), context)
}
export const DELETE = REST_DELETE(config)
export const PATCH = REST_PATCH(config)
export const PUT = REST_PUT(config)
export const OPTIONS = REST_OPTIONS(config)
