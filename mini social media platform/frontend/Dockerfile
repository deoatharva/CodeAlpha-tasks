# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Runner stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
# COPY custom nginx conf if needed for routing history mode, standard index fallback is fine
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
