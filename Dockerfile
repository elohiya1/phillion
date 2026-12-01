FROM caddy:2-alpine

WORKDIR /usr/share/caddy

COPY Caddyfile /etc/caddy/Caddyfile

COPY index.html .
COPY styles.css .
COPY assets/ ./assets/
COPY src/ ./src/

EXPOSE 8080
