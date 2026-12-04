FROM node:24.19.0

RUN corepack enable

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .

EXPOSE 5000

ENV PORT=5000

CMD ["pnpm", "exec", "tsx", "src/index.ts"]