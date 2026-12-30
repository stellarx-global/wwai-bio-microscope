FROM node:20-alpine
WORKDIR /app
COPY package.json ./
COPY bin ./bin
COPY src ./src
COPY docs ./docs
ENTRYPOINT ["node", "bin/wwai-bio-mcp.mjs"]
