# 1. Usa Node como base
FROM node:20-alpine

# 2. Define directorio de trabajo
WORKDIR /app

# 3. Copia package.json y package-lock.json
COPY package*.json ./

# 4. Instala dependencias
RUN npm install --only=production

# 5. Copia el código del servicio
COPY . .

# 6. Compila (NestJS -> dist/)
RUN npm run build

# 7. Expone el puerto
EXPOSE 3004

# 8. Comando de arranque
CMD ["node", "dist/main.js"]
