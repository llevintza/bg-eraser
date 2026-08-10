FROM node:20-bookworm-slim AS deps
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* turbo.json tsconfig.base.json ./
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
COPY packages/broker-catalog/package.json packages/broker-catalog/
COPY packages/db/package.json packages/db/
COPY packages/workers/package.json packages/workers/
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY . .
RUN pnpm --filter @bg-eraser/shared build \
 && pnpm --filter @bg-eraser/broker-catalog build \
 && pnpm --filter @bg-eraser/db build \
 && pnpm --filter @bg-eraser/workers build \
 && pnpm --filter @bg-eraser/web build

FROM node:20-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=build /app/apps/web/.next/standalone ./
COPY --from=build /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /app/packages/broker-catalog/brokers ./packages/broker-catalog/brokers
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
