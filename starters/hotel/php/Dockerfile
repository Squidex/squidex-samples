#
# Stage 1, Install packages
#
FROM composer:2 AS builder

WORKDIR /src

COPY composer.json composer.lock ./

RUN composer install --no-autoloader --no-dev --no-scripts --ignore-platform-reqs

COPY . .

RUN composer dump-autoload --no-dev

#
# Stage 2, Build runtime
#
FROM dunglas/frankenphp:1-php8.4

ENV SERVER_NAME=":3000"

WORKDIR /app

COPY --from=builder /src .

RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" && chown -R www-data storage bootstrap/cache /data/caddy /config/caddy

USER www-data

EXPOSE 3000
