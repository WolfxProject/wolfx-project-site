export default {
  async fetch(request, env): Promise<Response> {
    // The asset-first router has already served matching files. Fetch the
    // generated error page under its own cache policy, even for missing JS.
    // Conditional headers for a missing resource do not apply to this body.
    const method = request.method === 'HEAD' ? 'HEAD' : 'GET'
    const errorPage = await env.ASSETS.fetch(new Request(new URL('/404', request.url), { method }))
    if (!errorPage.ok)
      return errorPage
    return new Response(errorPage.body, { status: 404, headers: errorPage.headers })
  },
} satisfies ExportedHandler<Env>
