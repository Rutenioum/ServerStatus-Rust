FROM rust:1.97-alpine AS builder

WORKDIR /app

RUN apk add --no-cache musl-dev linux-headers git cmake make g++ ca-certificates

COPY . .

RUN cargo build --release --locked --bin stat_server
RUN strip /app/target/release/stat_server

FROM scratch AS production
LABEL maintainer="Rutenioum" \
    description="ServerStatus-Rust"

COPY --from=builder /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
COPY --from=builder /app/config.toml /config.toml
COPY --from=builder /app/target/release/stat_server /stat_server

WORKDIR /
EXPOSE 8080 9394

CMD ["/stat_server", "-c", "/config.toml"]
