# 🚀 Getting started with Strapi

Strapi comes with a full featured [Command Line Interface](https://docs.strapi.io/dev-docs/cli) (CLI) which lets you scaffold and manage your project in seconds.

### `develop`

Start your Strapi application with autoReload enabled. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-develop)

```
npm run develop
# or
yarn develop
```

### `start`

Start your Strapi application with autoReload disabled. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-start)

```
npm run start
# or
yarn start
```

### `build`

Build your admin panel. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-build)

```
npm run build
# or
yarn build
```

## ⚙️ Deployment

Strapi gives you many possible deployment options for your project including [Strapi Cloud](https://cloud.strapi.io). Browse the [deployment section of the documentation](https://docs.strapi.io/dev-docs/deployment) to find the best solution for your use case.

Run the back end with Node.js 22.20 or newer. Set `NODE_ENV=production` and set `PUBLIC_URL` to the external Strapi URL for each deployed environment.

- `DATABASE_URL` is required in production. PostgreSQL uses verified TLS by default. Set `DATABASE_SSL_CA` to your provider's CA certificate if its trust chain requires it. Literal `\n` sequences in the PEM are accepted.
- `CORS_ORIGINS` accepts a comma-separated list of explicit origins, for example `https://sadflower.fr,https://www.sadflower.fr`. Those two origins are the production default. Local development defaults to `http://localhost:3000,http://127.0.0.1:3000`. Add the exact front-end origin to the back-end configuration for each preview that uses it.
- Set `PROXY=true` only when Strapi is reachable solely through a trusted reverse proxy that replaces client-supplied forwarding headers. Rate limits use the resolved client IP.
- `AUTH_JWT_EXPIRES_IN` defaults to `1h`. `AUTH_RATE_LIMIT_INTERVAL_MS` and `AUTH_RATE_LIMIT_MAX` default to `60000` and `10`.

The self-profile and SadGotchu routes use the Users & Permissions `user.me` permission. Confirm that the Authenticated role and any custom member roles have it in each environment. Deploy the Strapi and front-end changes together so the community directory and pet features switch endpoints at the same time.

## 📚 Learn more

- [Resource center](https://strapi.io/resource-center) - Strapi resource center.
- [Strapi documentation](https://docs.strapi.io) - Official Strapi documentation.
- [Strapi tutorials](https://strapi.io/tutorials) - List of tutorials made by the core team and the community.
- [Strapi blog](https://strapi.io/blog) - Official Strapi blog containing articles made by the Strapi team and the community.
- [Changelog](https://strapi.io/changelog) - Find out about the Strapi product updates, new features and general improvements.

Feel free to check out the [Strapi GitHub repository](https://github.com/strapi/strapi). Your feedback and contributions are welcome!

## ✨ Community

- [Discord](https://discord.strapi.io) - Come chat with the Strapi community including the core team.
- [Forum](https://forum.strapi.io/) - Place to discuss, ask questions and find answers, show your Strapi project and get feedback or just talk with other Community members.
- [Awesome Strapi](https://github.com/strapi/awesome-strapi) - A curated list of awesome things related to Strapi.

---

<sub>🤫 Psst! [Strapi is hiring](https://strapi.io/careers).</sub>
