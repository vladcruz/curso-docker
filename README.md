# 🐳 Guia Prático de Docker: Do Conceito ao Docker Hub

Bem-vindo ao material oficial do nosso treinamento de **2 horas sobre Docker**! Este guia foi estruturado para quem está dando os primeiros passos com contêineres e quer dominar o ciclo de vida completo: entender a teoria por baixo do capô, orquestrar ambientes, empacotar uma aplicação web real, garantir a persistência de dados e publicá-la na nuvem.

---

## 🧭 Roteiro do Treinamento

### Parte 1: Fundamentação Teórica
1. [O que é o Docker?](#-1-o-que-é-o-docker)
2. [Como o Docker Funciona?](#-2-como-o-docker-funciona)
3. [Relevância nos Tempos Atuais](#-3-relevância-nos-tempos-atuais)
4. [Dicionário de Comandos Básicos](#-4-dicionário-de-comandos-básicos)
5. [Anatomia de um Contêiner: Hardware, Rede e Persistência](#-5-anatomia-de-um-contêiner-hardware-rede-e-persistência)

### Parte 2: Mão na Massa (Prática Guiada)
6. [Docker Hub: O Repositório Global e Boas-Vindas](#-6-docker-hub-o-repositório-global-e-boas-vindas)
7. [Orquestração e Receita: `docker-compose.yml` e `Dockerfile`](#-7-orquestração-e-receita-docker-composeyml-e-dockerfile)
8. [Montando o Projeto: Sistema de Tarefas (CRUD Completo)](#-8-montando-o-projeto-sistema-de-tarefas-crud-completo)
9. [O Teste de Fogo: Sem Persistência vs. Com Persistência](#-9-o-teste-de-fogo-sem-persistência-vs-com-persistência)
10. [Publicando sua Imagem no Docker Hub](#-10-publicando-sua-imagem-no-docker-hub)

---

# 📚 Parte 1: Fundamentação Teórica

## 📦 1. O que é o Docker?

Imagine o transporte marítimo antes da padronização dos contêineres metálicos: cada carga vinha em caixas de tamanhos diferentes, exigindo adaptações manuais para caber nos navios, trens ou caminhões. Quando o contêiner padrão foi criado, não importava o que havia dentro — o encaixe tornou-se universal.

O **Docker** aplica esse exato princípio ao desenvolvimento de software. Ele é uma plataforma aberta que permite empacotar uma aplicação junto com todas as suas dependências (bibliotecas, interpretadores, arquivos de configuração e binários de sistema) em uma unidade padronizada e isolada chamada **Contêiner**.

---

## ⚙️ 2. Como o Docker Funciona?

Diferente de uma Máquina Virtual (VM) tradicional — que precisa simular um hardware inteiro e instalar um Sistema Operacional completo (gastando gigabytes de RAM e disco) — o Docker trabalha com **virtualização a nível de sistema operacional**.

* **Docker Engine (Daemon):** É o motor que roda em segundo plano na sua máquina, gerenciando imagens, contêineres, redes e volumes.
* **Compartilhamento de Kernel:** Todos os contêineres que rodam na sua máquina compartilham o mesmo *kernel* (núcleo) do sistema operacional hospedeiro (*Host*), mas cada um enxerga apenas os seus próprios processos e arquivos isolados.
* **Imagem vs. Contêiner:**
  * **Imagem:** É um modelo estático e somente leitura (como a planta baixa de uma casa ou uma receita de bolo).
  * **Contêiner:** É a instância em execução de uma imagem (a casa construída ou o bolo assado). Você pode criar dezenas de contêineres a partir da mesma imagem.

---

## 🌍 3. Relevância nos Tempos Atuais

Hoje, o Docker é a espinha dorsal da engenharia de software moderna e da cultura DevOps:
* **Fim do *"Na minha máquina funciona"*:** Garante que o ambiente de desenvolvimento seja idêntico ao de testes e produção.
* **Agilidade e Escala:** Contêineres iniciam em frações de segundo, permitindo que sistemas escalem automaticamente na nuvem conforme a demanda de usuários.
* **Isolamento de Dependências:** Permite rodar projetos antigos (ex: Python 3.7) e projetos novos (ex: Python 3.12) na mesma máquina sem nenhum conflito.

---

## 📖 4. Dicionário de Comandos Básicos

Abaixo estão os comandos essenciais que utilizaremos no dia a dia, acompanhados de seus parâmetros principais:

| Comando | Descrição | Principais Parâmetros e Exemplos |
| :--- | :--- | :--- |
| **`docker pull`** | Baixa uma imagem do Docker Hub para a sua máquina local. | `docker pull vladcruz/curso-docker:latest` |
| **`docker images`** | Lista todas as imagens armazenadas localmente no seu computador. | `docker images -a` (`-a` mostra também camadas intermediárias) |
| **`docker run`** | Cria e inicia um novo contêiner a partir de uma imagem. | `-d`: Roda em segundo plano (*detached*).<br>`-p 8080:80`: Mapeia a porta `8080` do Host para a `80` do contêiner.<br>`--name meu-app`: Define um nome amigável.<br>`-v /local:/container`: Mapeia uma pasta para persistência. |
| **`docker ps`** | Lista os contêineres que estão rodando no momento. | `docker ps -a` (`-a` lista todos, incluindo os que já foram parados) |
| **`docker stop`** | Para a execução de um contêiner ativo de forma segura. | `docker stop meu-app` |
| **`docker start`** | Inicia novamente um contêiner que estava parado. | `docker start meu-app` |
| **`docker rm`** | Remove permanentemente um contêiner parado. | `docker rm -f meu-app` (`-f` força a remoção mesmo se estiver rodando) |
| **`docker rmi`** | Apaga uma imagem armazenada na sua máquina. | `docker rmi vladcruz/curso-docker` |
| **`docker logs`** | Exibe as mensagens de saída e erros gerados dentro do contêiner. | `docker logs -f meu-app` (`-f` acompanha os logs em tempo real) |
| **`docker build`** | Constrói uma nova imagem a partir de um arquivo `Dockerfile`. | `docker build -t minha-imagem:v1 .` (`-t` dá um nome/tag; `.` indica a pasta atual) |

---

## 🖥️ 5. Anatomia de um Contêiner: Hardware, Rede e Persistência

Quando executamos um contêiner, como ele interage com o nosso computador (*Host*)?

1. **Uso de Hardware (CPU e Memória):**
   Por padrão, um contêiner tem acesso dinâmico aos recursos de CPU e memória RAM da máquina hospedeira, utilizando apenas o que precisa no momento. Se necessário, podemos limitar esse consumo (ex: `--memory="512m"`).
2. **Conexão de Rede (Port Mapping):**
   Cada contêiner nasce dentro de uma rede virtual isolada (chamada *Bridge*), ganhando seu próprio endereço IP interno. Para que você consiga acessar uma aplicação web rodando dentro dele pelo seu navegador, criamos uma "ponte" mapeando portas (`-p PORTA_HOST:PORTA_CONTAINER`).
3. **Filesystem e Persistência de Dados (Volumes):**
   * **O Problema:** O sistema de arquivos interno de um contêiner é **efêmero** (temporário). Quando um contêiner é removido (`docker rm`), tudo o que foi criado ou alterado dentro dele desaparece para sempre.
   * **A Solução:** Para salvar dados importantes (como bancos de dados ou arquivos JSON), utilizamos **Volumes** ou **Bind Mounts**. Conectamos uma pasta real do seu computador diretamente a uma pasta interna do contêiner. Assim, o contêiner pode ser destruído e recriado quantas vezes você quiser — os dados estarão seguros na sua máquina!

---

# 🛠️ Parte 2: Mão na Massa (Prática Guiada)

## 🌐 6. Docker Hub: O Repositório Global e Boas-Vindas

O **Docker Hub** (`hub.docker.com`) é como o "GitHub das imagens Docker". É um registro público na nuvem onde empresas e desenvolvedores hospedam imagens oficiais (como Python, Nginx, PostgreSQL) e suas próprias aplicações.

### Primeiro Contato Prático: Imagem de Boas-Vindas
Vamos baixar e executar a imagem oficial do nosso treinamento configurando a porta `8080`:

1. Abra o terminal integrado no **VS Code** e execute:
   ```bash
   docker run -d -p 8080:80 --name boas-vindas vladcruz/curso-docker
   ```
2. Abra o seu navegador e acesse: **`http://localhost:8080`**
3. Observe a página de boas-vindas rodando diretamente de dentro do contêiner!
4. Após validar, podemos parar e limpar este contêiner de teste:
   ```bash
   docker stop boas-vindas
   docker rm boas-vindas
   ```

---

## 📐 7. Orquestração e Receita: `docker-compose.yml` e `Dockerfile`

Antes de construirmos nosso sistema, precisamos entender os dois arquivos fundamentais de qualquer projeto Docker moderno:

1. **`Dockerfile` (A Receita Individual):** Ensina o Docker a pegar o código da nossa aplicação, instalar o Python e as bibliotecas necessárias, e gerar a nossa imagem personalizada.
2. **`docker-compose.yml` (O Maestro / Orquestrador):** Em vez de digitarmos comandos `docker run` gigantes no terminal, escrevemos toda a configuração (portas, nomes, volumes, regras de reinicialização) neste arquivo YAML e subimos tudo com um único comando: `docker compose up`.

---

## 📝 8. Montando o Projeto: Sistema de Tarefas (CRUD Completo)

Nosso objetivo aqui é focar **100% no empacotamento e execução com Docker** — não precisaremos instalar Python ou ambientes virtuais na máquina local!

### Passo 8.1: Organização das Pastas
Crie uma pasta chamada `sistema-tarefas` no seu computador e organize os arquivos fornecidos neste repositório exatamente na seguinte estrutura:

```text
sistema-tarefas/
├── app.py                  # Código da aplicação web (Flask)
├── requirements.txt        # Lista de dependências Python
├── Dockerfile              # Receita para construir a imagem
├── docker-compose.yml      # Orquestrador do contêiner
├── templates/
│   └── index.html          # Interface visual (Adicionar, Editar, Excluir e Status)
└── data/                   # Pasta onde o arquivo tasks.json será gerado
```

### Funcionalidades da Aplicação:
* **Adicionar** novas tarefas.
* **Editar** o título de tarefas existentes.
* **Alterar o Status** entre: `Novo`, `Em andamento`, `Cancelado` e `Completo`.
* **Apagar** tarefas.
* Todo o armazenamento é feito localmente em um arquivo **`data/tasks.json`**.

---

## 🔥 9. O Teste de Fogo: Sem Persistência vs. Com Persistência

Vamos comprovar na prática por que a configuração de volumes é vital para qualquer aplicação.

### Cenário A: Rodando SEM Persistência de Dados
1. No arquivo `docker-compose.yml`, certifique-se de que a linha de `volumes` esteja **comentada** (com `#` na frente).
2. Suba a aplicação construindo a imagem localmente:
   ```bash
   docker compose up --build -d
   ```
3. Acesse **`http://localhost:5000`**, crie 3 tarefas e mude o status de uma delas para *Completo*.
4. Agora, derrube e remova o contêiner:
   ```bash
   docker compose down
   ```
5. Suba o ambiente novamente (`docker compose up -d`) e atualize a página no navegador (`F5`). **Todas as tarefas sumiram!** Como não havia volume mapeado, os dados morreram junto com o contêiner anterior.

### Cenário B: Rodando COM Persistência de Dados
1. No arquivo `docker-compose.yml`, **descomente** a seção de `volumes`:
   ```yaml
   volumes:
     - ./data:/app/data
   ```
2. Recrie o contêiner aplicando a nova configuração:
   ```bash
   docker compose up -d
   ```
3. Acesse **`http://localhost:5000`**, adicione suas tarefas novamente e observe no seu VS Code que o arquivo **`data/tasks.json`** apareceu dentro da sua pasta local!
4. Faça o teste novamente: derrube tudo com `docker compose down`, suba com `docker compose up -d` e atualize o navegador. **Seus dados estão intactos!**

---

## 🚀 10. Publicando sua Imagem no Docker Hub

Agora que sua aplicação está empacotada e validada, vamos enviá-la para a nuvem para que qualquer pessoa no mundo possa baixá-la e executá-la.

### Passo a Passo para Publicação:
1. Crie uma conta gratuita em [hub.docker.com](https://hub.docker.com).
2. No terminal do VS Code, faça login na sua conta:
   ```bash
   docker login
   ```
3. Construa (ou renomeie) sua imagem usando o padrão `seu-usuario/nome-da-imagem:versao`:
   ```bash
   docker build -t seu-usuario/sistema-tarefas:v1 .
   ```
4. Envie a imagem para o Docker Hub:
   ```bash
   docker push seu-usuario/sistema-tarefas:v1
   ```
5. Pronto! Agora sua imagem está publicada na nuvem e pode ser executada em qualquer servidor do mundo com `docker run -d -p 5000:5000 seu-usuario/sistema-tarefas:v1`.