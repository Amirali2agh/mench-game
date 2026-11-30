# syntax=docker/dockerfile:1

# Production image for the React client: a Node stage compiles the bundle, an
# unprivileged nginx stage serves it together with the reverse-proxy rules the
# client relies on (`/api` and `/ws` on the page origin).
#
#   docker build -t mench-front ./front
#   docker run -p 8080:8080 -e BACKEND_HOST=<backend-host>:8000 mench-front
#
# `docker compose up --build` wires it to the `web` service and publishes the
# REST/WS ports as well.

# --- build -------------------------------------------------------------------
# Node 24 matches the version CI uses and the lockfile is resolved against.
FROM node:24-alpine AS build

WORKDIR /app

# Package index for the install. Deployments in restricted networks can point it
# at an npm mirror, e.g. --build-arg NPM_REGISTRY=https://<mirror>/npm/
ARG NPM_REGISTRY=https://registry.npmjs.org

# Manifests first: a source-only change reuses the installed dependency layer.
COPY package.json package-lock.json ./

# `npm ci` installs exactly the lockfile and fails when the two files disagree.
RUN npm ci --registry "${NPM_REGISTRY}" --no-audit --no-fund

# Vite inlines these at build time. Empty means same origin, which is what the
# bundled nginx config serves; `front/.env.example` documents the alternatives.
ARG VITE_API_BASE_URL=
ARG VITE_WS_BASE_URL=
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_WS_BASE_URL=${VITE_WS_BASE_URL}

COPY . .

# `npm run build` runs `tsc` before Vite, so a type error fails the image build.
RUN npm run build

# --- runtime -----------------------------------------------------------------
# The unprivileged nginx variant listens on 8080 and runs as uid 101, so the
# container needs neither root nor extra capabilities.
FROM nginxinc/nginx-unprivileged:1.29-alpine AS runtime

# `BACKEND_HOST` is the upstream (`host:port`) substituted into the nginx
# template at start-up. `NGINX_ENTRYPOINT_LOCAL_RESOLVERS` makes the image
# entrypoint export the container's nameservers as `NGINX_LOCAL_RESOLVERS`, so
# the proxy resolves the backend through whatever DNS the platform provides
# (compose's embedded resolver, the host resolver, a cluster DNS) instead of a
# hard-coded address.
ENV BACKEND_HOST=web:8000 \
    NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1 \
    NGINX_ENVSUBST_FILTER="(BACKEND_HOST|NGINX_LOCAL_RESOLVERS)"

# The runtime stage already runs as the unprivileged `nginx` user and the
# entrypoint renders this template at start-up, so the copy is chowned: a
# checkout with a restrictive umask still yields a file that user can read, and
# the image never needs root.
COPY --chown=nginx:nginx nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

# Unhealthy as soon as nginx stops serving the shell.
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1

# The image entrypoint renders the template and then runs this command.
CMD ["nginx", "-g", "daemon off;"]
