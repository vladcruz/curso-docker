# Imagem base enxuta: Alpine Linux com Nginx
FROM alpine:3.21

LABEL maintainer="Vladmir Cruz <vladcruz.com.br>" \
      description="Página de boas-vindas do Curso Básico de Docker do Vlad"

# Instala somente o Nginx sem manter cache de pacotes
RUN apk add --no-cache nginx \
    && mkdir -p /run/nginx /var/www/html

# Configuração limpa do servidor Nginx
COPY nginx.conf /etc/nginx/nginx.conf

# Arquivos estáticos da single page (HTML + CSS + JS)
COPY src/ /var/www/html/

EXPOSE 80

# Executa o Nginx em primeiro plano (padrão recomendado para containers)
CMD ["nginx", "-g", "daemon off;"]
