FROM rust:slim AS build
WORKDIR /app
COPY . .
RUN cargo run --release

FROM nginx:alpine
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /app/dist
