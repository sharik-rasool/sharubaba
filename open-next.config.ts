import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default {
  ...defineCloudflareConfig({
    // Serves all pre-rendered SSG pages from Cloudflare Static Assets (0 ms Worker CPU, no R2/KV required).
    // To enable runtime ISR via free Workers KV later, swap to:
    //   import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
    //   incrementalCache: kvIncrementalCache,
    incrementalCache: staticAssetsIncrementalCache,
    enableCacheInterception: true,
  }),
  buildCommand: "npm run build",
};
