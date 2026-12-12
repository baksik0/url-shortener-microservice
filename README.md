# URL Shortener Microservice

Run `npm ci` and `npm start`, then open [http://localhost:3000/](http://localhost:3000/). Set `PORT` to use a different port.

- `POST /api/shorturl` accepts a `url` field from an HTML form or JSON. It returns `original_url` and a numeric `short_url`.
- `GET /api/shorturl/1` redirects to the URL associated with ID 1.
- Invalid input returns `{"error":"invalid url"}`.

The service stores shortened links in the local `short-urls.json` file so they survive a restart.
