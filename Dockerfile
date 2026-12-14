# ---------- build ----------
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=optional
COPY . .
RUN npx ng build --configuration production

# ---------- runtime (nginx sirve el SPA y redirige /api al backend) ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/TaskFlow/browser /usr/share/nginx/html
EXPOSE 80
