FROM ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y curl ca-certificates && \
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get install -y nodejs && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* turbo.json tsconfig.base.json ./
COPY packages ./packages
COPY apps ./apps

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate && \
    pnpm install --frozen-lockfile && \
    pnpm --filter @bg-eraser/shared build && \
    pnpm --filter @bg-eraser/broker-catalog build && \
    pnpm --filter @bg-eraser/db build && \
    pnpm --filter @bg-eraser/workers build && \
    pnpm --filter @bg-eraser/workers exec playwright install --with-deps chromium

WORKDIR /app/packages/workers
CMD ["node", "dist/form-runner.js"]
