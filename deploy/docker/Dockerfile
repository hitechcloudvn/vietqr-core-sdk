# syntax=docker/dockerfile:1.4
# ==============================================================================
# Multi-Arch Production Dockerfile for VietQR Gateway & SaaS Engine
# Supports: linux/amd64, linux/arm64, linux/arm/v7
# ==============================================================================

# Stage 1: Build stage
FROM rust:1-bookworm AS builder

WORKDIR /usr/src/app

# Install required build tools
RUN apt-get update && apt-get install -y --no-install-recommends \
    pkg-config \
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy cargo configuration and dependencies
COPY server/Cargo.toml server/Cargo.lock ./
RUN mkdir src && echo "fn main() {}" > src/main.rs && cargo build --release || true && rm -rf src

# Copy source code and assets
COPY server/src ./src
COPY server/assets ./assets

# Build final optimized binary
RUN cargo build --release --bin vietqr-gateway

# Stage 2: Minimal runtime image
FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    tzdata \
    && rm -rf /var/lib/apt/lists/*

# Create unprivileged system user
RUN groupadd -g 1000 vietqr && \
    useradd -u 1000 -g vietqr -s /bin/false -m vietqr

WORKDIR /app

# Copy binary and assets from builder
COPY --from=builder /usr/src/app/target/release/vietqr-gateway /app/vietqr-gateway
COPY --from=builder /usr/src/app/assets /app/server/assets

RUN chown -R vietqr:vietqr /app

USER vietqr

ENV PORT=8080 \
    VIETQR_PORT=8080 \
    RUST_LOG=vietqr_gateway=info,tower_http=info

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1

ENTRYPOINT ["/app/vietqr-gateway"]
