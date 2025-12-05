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
RUN apk add --no-cache sqlite-libs libgcc
WORKDIR /app
COPY --from=front /app/dist /app/public
COPY --from=builder /app/target/release/back /app/back
COPY Snake /app/Snake
COPY SpaceInvador /app/SpaceInvador
COPY Dessin /app/Dessin
COPY Trou /app/Trou
RUN mkdir -p /app/db && chmod -R 777 /app/db
ENV DATABASE_URL=sqlite:/app/db/database.db
RUN touch /app/db/database.db
RUN chmod 777 /app/db/database.db
EXPOSE 8080
CMD ["/app/back"]

