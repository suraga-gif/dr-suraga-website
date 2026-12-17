// Small Cloudflare Worker that sits in front of the website.
//
// Web pages: every request that matches a built file is served straight from _site and never
// reaches this code. Anything else is passed to the static files too, so the 404 page still shows.
//
// Daily publishing: Cloudflare runs scheduled() at the times in wrangler.jsonc ("triggers").
// It calls the website's Deploy Hook, which makes Cloudflare rebuild the site, so posts dated
// today go live at about 7 am India time. The hook address is kept as the secret DEPLOY_HOOK_URL
// (Cloudflare: Workers & Pages > dr-suraga-website > Settings > Variables and Secrets).
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },

  async scheduled(event, env, ctx) {
    console.log(`Daily publish timer ran (${event.cron}).`);
    if (!env.DEPLOY_HOOK_URL) {
      console.error("Daily publish skipped: the DEPLOY_HOOK_URL secret is not set.");
      return;
    }
    ctx.waitUntil(
      fetch(env.DEPLOY_HOOK_URL, { method: "POST" }).then(async (res) => {
        const body = await res.text();
        if (!res.ok) throw new Error(`Deploy hook failed (${res.status}): ${body}`);
        console.log(`Daily publish: rebuild started. ${body}`);
      })
    );
  },
};
