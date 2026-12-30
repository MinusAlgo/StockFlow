# Build React Frontend

FROM node:24-bookworm-slim AS frontend

WORKDIR /frontend

COPY frontend/package.json frontend/package-lock.json ./

RUN npm ci

COPY frontend/ ./

RUN npm run build


# Laravel Backend

FROM php:8.5-apache

WORKDIR /var/www/html

# Install system dependencies

RUN apt-get update && apt-get install -y \
    git \
    unzip \
    libzip-dev \
    libicu-dev \
    libonig-dev \
    && docker-php-ext-install \
    pdo_mysql \
    mbstring \
    bcmath \
    intl \
    zip \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*

# Install Composer

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Copy Laravel application

COPY backend/ ./

# Create Laravel directories

RUN mkdir -p \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    bootstrap/cache

# Install Laravel dependencies

RUN COMPOSER_ALLOW_SUPERUSER=1 composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader

# Copy React production build

COPY --from=frontend /frontend/dist/ /var/www/html/public/

# Configure Apache

COPY apache.conf /etc/apache2/sites-available/000-default.conf

# Set permissions

RUN chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache \
    && apache2ctl configtest

EXPOSE 80

CMD ["apache2-foreground"]