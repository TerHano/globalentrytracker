FROM node:20-alpine AS development-dependencies-env
COPY ./package.json package-lock.json /app/
WORKDIR /app
RUN npm ci

FROM node:20-alpine AS production-dependencies-env
COPY ./package.json package-lock.json /app/
WORKDIR /app
RUN npm ci --omit=dev

FROM node:20-alpine AS build-env
# Vite inlines VITE_* variables into the bundle at build time, so the API URL
# must be supplied as a build arg (Render passes service env vars as build args).
ARG VITE_API_SERVER_BASE_URL
ENV VITE_API_SERVER_BASE_URL=$VITE_API_SERVER_BASE_URL
COPY . /app/
COPY --from=development-dependencies-env /app/node_modules /app/node_modules
WORKDIR /app
RUN npm run build

FROM node:20-alpine
ENV NODE_ENV=production
COPY ./package.json package-lock.json /app/
COPY --from=production-dependencies-env /app/node_modules /app/node_modules
COPY --from=build-env /app/build /app/build
WORKDIR /app
USER node
EXPOSE 3000
CMD ["npm", "run", "start"]
