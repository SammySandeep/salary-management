# syntax=docker/dockerfile:1
# check=error=true

# One image for the whole app: the React build is served by the Rails API.
#   docker build -t salary-management .
#   docker run -p 3000:3000 -e DATABASE_URL=... -e SECRET_KEY_BASE=... salary-management

# Must match backend/.ruby-version. Declared before the first FROM so later stages can use it.
ARG RUBY_VERSION=4.0.5

# ---- Frontend build -------------------------------------------------------
FROM docker.io/library/node:20-slim AS frontend
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# ---- Rails base ------------------------------------------------------------
FROM docker.io/library/ruby:$RUBY_VERSION-slim AS base
WORKDIR /rails

RUN apt-get update -qq && \
    apt-get install --no-install-recommends -y curl libjemalloc2 postgresql-client && \
    rm -rf /var/lib/apt/lists /var/cache/apt/archives

ENV RAILS_ENV="production" \
    BUNDLE_DEPLOYMENT="1" \
    BUNDLE_PATH="/usr/local/bundle" \
    BUNDLE_WITHOUT="development:test"

# ---- Gems + app code -------------------------------------------------------
FROM base AS build

RUN apt-get update -qq && \
    apt-get install --no-install-recommends -y build-essential git libpq-dev libyaml-dev pkg-config && \
    rm -rf /var/lib/apt/lists /var/cache/apt/archives

COPY backend/Gemfile backend/Gemfile.lock ./
RUN bundle install && \
    rm -rf ~/.bundle/ "${BUNDLE_PATH}"/ruby/*/cache "${BUNDLE_PATH}"/ruby/*/bundler/gems/*/.git && \
    bundle exec bootsnap precompile --gemfile

COPY backend/ ./
RUN bundle exec bootsnap precompile app/ lib/

# Hashed assets go to public/ (cached for a year); index.html is kept outside
# public/ so it is always served by FrontendController with no-cache.
COPY --from=frontend /frontend/dist/assets ./public/assets
COPY --from=frontend /frontend/dist/index.html ./spa/index.html

# ---- Runtime image ---------------------------------------------------------
FROM base

COPY --from=build "${BUNDLE_PATH}" "${BUNDLE_PATH}"
COPY --from=build /rails /rails

RUN groupadd --system --gid 1000 rails && \
    useradd rails --uid 1000 --gid 1000 --create-home --shell /bin/bash && \
    chown -R rails:rails db log tmp
USER 1000:1000

# Entrypoint migrates the database and seeds it if it is empty.
ENTRYPOINT ["/rails/bin/docker-entrypoint"]

EXPOSE 3000
CMD ["./bin/rails", "server"]
