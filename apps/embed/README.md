# Embed

Host widget.iife.js somewhere public, and change /apps/web/modules/integration/constants.ts steps src to match hosted url.
then update widget.iife.js with build pointing at widget.

```bash
VITE_WIDGET_URL=https://whereveryouhostedit.com pnpm build
```
