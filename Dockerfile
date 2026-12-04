# Imagem base oficial e leve do Python
FROM python:3.11-alpine

# Define o diretório de trabalho interno do contêiner
WORKDIR /app

# Copia primeiro o arquivo de dependências (aproveita o cache de camadas do Docker)
COPY requirements.txt .

# Instala as dependências Python dentro do contêiner
RUN pip install --no-cache-dir -r requirements.txt

# Copia o restante do código da nossa aplicação para dentro do contêiner
COPY . .

# Informa a porta que a aplicação escuta
EXPOSE 5000

# Comando padrão executado ao iniciar o contêiner
CMD ["python", "app.py"]