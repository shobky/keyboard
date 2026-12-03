# Static build of the app, served by nginx (docs/architecture.md, "Deployment").
FROM node:22-alpine AS build
WORKDIR /repo
COPY app/package.json app/package-lock.json app/
RUN npm --prefix app ci
COPY package.json ./
COPY content content
COPY app app
RUN npm run build

FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/app/dist /usr/share/nginx/html
EXPOSE 80
