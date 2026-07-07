# ==========================================
# Stage 1: Build aplikace pomocí Node.js
# ==========================================
FROM node:26-alpine AS build

WORKDIR /app

COPY . .

# Nainstalujeme závislosti (čistá instalace pro CI/produkci)
RUN npm ci

# Spustíme Vite produkční build (vytvoří složku build/ nebo dist/)
RUN npm run generate:api
RUN npm run build

# ==========================================
# Stage 2: Spuštění aplikace pomocí Nginx
# ==========================================
FROM nginx:1.31.2-alpine

# Volitelné: Odstraníme výchozí statické soubory Nginx
RUN rm -rf /usr/share/nginx/html/*

# Zkopírujeme vygenerovaný produkční kód z první fáze do složky Nginxu
# Pozor: Vite standardně generuje do složky "dist". Pokud máš v configu jinou, uprav cestu.
COPY --from=build /app/dist /usr/share/nginx/html

# Exponujeme standardní HTTP port
EXPOSE 80

# Nginx běží automaticky na popředí, ENTRYPOINT není pro základní běh nutné přepisovat
CMD ["nginx", "-g", "daemon off;"]