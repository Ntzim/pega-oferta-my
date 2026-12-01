FROM node:22-alpine
WORKDIR /app

# Dependencias do painel e do servico de WhatsApp (tsx roda o servico, por isso instala tudo)
COPY package.json package-lock.json* ./
RUN npm install
COPY servicos/whatsapp/package.json servicos/whatsapp/package-lock.json* ./servicos/whatsapp/
RUN cd servicos/whatsapp && npm install

COPY . .
RUN npm run build

ENV NODE_ENV=production \
    PORT=3000 \
    PEGA_HOST=0.0.0.0 \
    PEGA_DADOS_DIR=/app/dados \
    WHATSAPP_DADOS_DIR=/app/dados/whatsapp

# Tudo que precisa sobreviver a um redeploy (banco, segredo interno, sessoes do WhatsApp)
# fica em /app/dados. No Railway, monte um Volume nesse caminho (o Railway nao aceita VOLUME aqui).
EXPOSE 3000

# Painel + WhatsApp (QR) + coletor de 20s + piloto automatico, num container so.
# O painel escuta em 0.0.0.0:$PORT; o WhatsApp fica em 127.0.0.1:4320 (so interno).
CMD ["node", "scripts/tudo.mjs", "--producao"]
