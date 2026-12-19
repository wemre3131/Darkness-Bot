FROM node:20-bookworm-slim

# ffmpeg is required by discord-player for audio playback
RUN apt-get update -qq \
 && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production
CMD ["npm", "start"]
