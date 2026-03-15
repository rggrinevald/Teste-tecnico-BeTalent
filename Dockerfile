FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npx prisma generate

EXPOSE 3333

CMD ["sh", "-c", "npx prisma db push --skip-generate && node ace migration:run --force && node ace db:seed && node ace serve --watch"]
