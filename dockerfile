FROM node:alpine AS front
WORKDIR /app
COPY front .
RUN npm i && npm run build

FROM rust:alpine AS back
WORKDIR /app
COPY back .
RUN apk add --no-cache musl-dev
RUN cargo build --release

FROM alpine:latest
WORKDIR /app
COPY --from=front /app/dist /app/public
COPY --from=back /app/target/release/back /app/back
EXPOSE 8080
CMD ["/app/back"]

