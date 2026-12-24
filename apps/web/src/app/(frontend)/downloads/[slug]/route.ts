import { readPublicDownload } from '@/server/public-data'

// A file the owner offers (ADR-0024). The decision lives in the public-data
// module and is made again on every request, so switching it off works at
// once. Every refusal is the same 404.
export const dynamic = 'force-dynamic'

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }): Promise<Response> {
  const file = await readPublicDownload((await context.params).slug)
  if (!file) {
    return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })
  }
  return new Response(file.body as BodyInit, {
    status: 200,
    headers: {
      'Content-Type': file.contentType,
      'Content-Length': String(file.body.byteLength),
      'Content-Disposition': `attachment; filename="${file.filename.replace(/[^\w.-]/g, '_')}"`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
