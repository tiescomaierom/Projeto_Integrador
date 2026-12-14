# etapa 1: instalar dependências e compilar o TypeScript
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# etapa 2: rodar (só as dependências de produção + o código compilado)
FROM node:24-alpine
# tzdata: o fuso America/Sao_Paulo vale também para os logs e para o job de alertas
RUN apk add --no-cache tzdata
WORKDIR /app
ENV NODE_ENV=production \
    TZ=America/Sao_Paulo
COPY package*.json ./
RUN npm install --omit=dev
COPY --from=build /app/dist ./dist
RUN mkdir -p /app/uploads
EXPOSE 8080
CMD ["node", "dist/main.js"]
