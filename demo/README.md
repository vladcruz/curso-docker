# Curso Básico de Docker do Vlad

Aplicação web de boas-vindas para os alunos do **Curso Básico de Docker** do [Vladmir Cruz](https://vladcruz.com.br), empacotada em uma imagem Docker super limpa baseada em **Alpine Linux 3.21 + Nginx**.

## O que esta aplicação demonstra

- **Imagem enxuta**: `alpine:3.21` instalando apenas o `nginx` com `--no-cache`.
- **Configuração limpa**: `nginx.conf` minimalista servindo arquivos estáticos com logs em `stdout`/`stderr`.
- **Single Page Flat Vetorial**: página `HTML + CSS + JS` puros com a paleta de cores e estilo inspirados em `vladcruz.com.br`, animando um navio porta-contêineres navegando da direita para a esquerda até atracar no porto e dando zoom no Capitão Vladmir.

## Estrutura do projeto

```text
.
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── .dockerignore
└── src/
    ├── index.html
    ├── css/
    │   └── style.css
    └── js/
        └── main.js
```

## Como executar com Docker

### Opção 1 — Docker CLI

```bash
# 1. Construir a imagem
docker build -t curso-docker-vlad .

# 2. Subir o container na porta 8080
docker run -d --name curso-docker-vlad -p 8080:80 curso-docker-vlad
```

Depois, abra no navegador: **http://localhost:8080**

Para parar e remover o container:

```bash
docker rm -f curso-docker-vlad
```

### Opção 2 — Docker Compose

```bash
docker compose up -d --build
```

Para encerrar:

```bash
docker compose down
```
