# Etapa 1: compilación de la aplicación Angular.
FROM node:22-alpine AS build

WORKDIR /app

# Instalación reproducible de las dependencias.
COPY package.json package-lock.json ./

RUN npm ci

# Compilación de la aplicación para producción.
COPY . .

RUN npm run build -- --configuration production

# Etapa 2: publicación de los archivos estáticos.
FROM nginx:1.28-alpine

# Configuración del servidor web y proxy inverso.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia de los archivos generados por Angular.
COPY --from=build /app/dist/ecommerce-web/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]