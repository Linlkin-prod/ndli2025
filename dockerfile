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

FROM fedora:latest AS godot
# mkdir dist if not exists, install godot and dependencies
RUN dnf install -y godot fontconfig wget unzip
# Create templates directory Godot expects
RUN mkdir -p /root/.local/share/godot/export_templates/4.5.1.stable

# Download export templates archive for 4.5.1
RUN wget -O /tmp/godot-4.5.1-templates.tpz \
  "https://downloads.godotengine.org/?version=4.5.1&flavor=stable&slug=export_templates.tpz&platform=templates" \
  && mkdir -p /tmp/godot-templates \
  && unzip /tmp/godot-4.5.1-templates.tpz -d /tmp/godot-templates

# Copy just the web templates to the expected path
RUN cp -r /tmp/godot-templates/templates/web_nothreads_debug.zip \
      /root/.local/share/godot/export_templates/4.5.1.stable/web_nothreads_debug.zip \
  && cp -r /tmp/godot-templates/templates/web_nothreads_release.zip \
      /root/.local/share/godot/export_templates/4.5.1.stable/web_nothreads_release.zip

WORKDIR /app
COPY godot .
RUN mkdir -p /app/dist
RUN godot --headless --export-release "Web" "dist/game.html"

FROM alpine:latest
WORKDIR /app
COPY --from=front /app/dist /app/public
COPY --from=godot /app/dist /app/game
COPY --from=builder /app/target/release/back /app/back
EXPOSE 8080
CMD ["/app/back"]

