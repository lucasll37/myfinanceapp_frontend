FROM node:20-alpine

WORKDIR /app

# Copiar package files
COPY package*.json ./

# Instalar dependências
RUN npm ci

# Copiar código fonte
COPY . .

# Expor porta do Vite
EXPOSE 5173

# Comando para desenvolvimento com host 0.0.0.0 para acessar de fora do container
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]