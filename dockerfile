FROM node:alpine AS front
WORKDIR /app
COPY front .
RUN npm i && npm run build

FROM rust:alpine AS chef
RUN apk add --no-cache musl-dev
RUN cargo install cargo-chef
WORKDIR /app

FROM chef AS planner
COPY back .
RUN cargo chef prepare  --recipe-path recipe.json

FROM chef AS builder
COPY --from=planner /app/recipe.json recipe.json
# Build dependencies - this is the caching Docker layer!
RUN cargo chef cook --release --recipe-path recipe.json
# Build application
COPY back .
RUN apk add --no-cache musl-dev
RUN cargo build --release

FROM alpine:latest
WORKDIR /app
COPY --from=front /app/dist /app/public
COPY --from=builder /app/target/release/back /app/back
EXPOSE 8080
CMD ["/app/back"]

