# Tests for Quiet Hours

Start the website with an unchanged app from the template, then run:

```
npm install
npx playwright install chromium
npm test
```

React, Angular and Vue have no server, so run only the tests for the browser:

```
npm run test:browser
```

| Variable            | Default                 |
| ------------------- | ----------------------- |
| `BASE_URL`          | `http://localhost:3000` |
| `PREVIEW_SECRET`    | `preview`               |
| `REVALIDATE_SECRET` | `revalidate`            |

The booking test creates a draft in `booking-requests`. Do not run the tests against a real website.
