FROM node:20-alpine
WORKDIR /app
COPY package.json ./
COPY bin ./bin
COPY src ./src
COPY data ./data
COPY docs ./docs
ENTRYPOINT ["node", "bin/wwai-bio-mcp.mjs"]
