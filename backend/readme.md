# Portfólio

Site de portfólio pessoal com navegação inspirada nos menus do PlayStation 2, para exibir projetos e criações.

## Stack

| Camada | Tecnologias |
|---|---|
| Front-end | Next.js, React, TypeScript *(em desenvolvimento)* |
| Back-end | Node.js 26, Express 5, TypeScript 7 |
| Banco de dados | MySQL 9.7 LTS, TypeORM |
| Validação | Zod |
| Testes | Jest, Supertest |

## Estrutura

```
portfolio/
└── backend/
    └── src/
        ├── config/        # leitura e validação das variáveis de ambiente
        ├── database/      # conexão e migrations
        ├── entities/      # tabelas do banco (TypeORM)
        ├── modules/       # funcionalidades (auth, projects)
        ├── scripts/       # comandos de terminal (criar admin)
        ├── shared/        # erros, senhas, tokens
        └── test-utils/    # repositórios em memória para os testes
```

Cada módulo segue a mesma divisão em camadas: **rotas → controller → service → repository**.

## Como rodar o back-end

### Pré-requisitos

- Node.js 26 LTS
- MySQL 9.7 LTS

### 1. Instalar as dependências

```bash
cd backend
npm install
```

### 2. Criar o banco e o usuário

No MySQL, com um usuário administrador:

```sql
CREATE DATABASE portfolio CHARACTER SET utf8mb4;
CREATE USER 'portfolio_app'@'localhost' IDENTIFIED BY 'uma-senha-forte';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, DROP, REFERENCES
  ON portfolio.* TO 'portfolio_app'@'localhost';
```

### 3. Copiar a chave pública do MySQL

O MySQL usa o método de autenticação `caching_sha2_password`, que precisa da chave pública do servidor em conexões sem TLS. Copie a chave para a pasta `backend` (no Windows, em um terminal como administrador):

```powershell
Copy-Item "C:\ProgramData\MySQL\MySQL Server 9.7\Data\public_key.pem" ".\mysql-public-key.pem"
```

O arquivo é ignorado pelo Git, pois é específico de cada máquina.

### 4. Configurar o ambiente

Copie o `.env.example` para `.env` e preencha a senha do banco:

```bash
cp .env.example .env
```

### 5. Criar as tabelas e o usuário admin

```bash
npm run migration:run
npm run admin:create
```

### 6. Iniciar

```bash
npm run build
npm start
```

A API fica disponível em `http://localhost:3333`.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run build` | Compila o TypeScript para `dist/` |
| `npm start` | Inicia o servidor |
| `npm test` | Roda os testes |
| `npm run typecheck` | Confere os tipos sem compilar |
| `npm run migration:generate -- <caminho>` | Gera uma migration a partir das entidades |
| `npm run migration:run` | Executa as migrations pendentes |
| `npm run migration:revert` | Desfaz a última migration |
| `npm run admin:create` | Cria um usuário administrador |

## API

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/health` | público | Verifica se a API está no ar |
| POST | `/api/auth/login` | público | Login (retorna o token) |
| POST | `/api/auth/logout` | autenticado | Encerra a sessão |
| GET | `/api/projects` | público | Lista os projetos publicados |
| GET | `/api/projects/:slug` | público | Busca um projeto publicado |
| POST | `/api/projects` | autenticado | Cadastra um projeto |
| PATCH | `/api/projects/:id` | autenticado | Edita um projeto |
| DELETE | `/api/projects/:id` | autenticado | Apaga um projeto |

Rotas autenticadas exigem o cabeçalho `Authorization: Bearer <token>`.

## Segurança

- Senhas guardadas com **Argon2id** (parâmetros recomendados pela OWASP)
- Sessões com token aleatório, guardado no banco apenas como hash SHA-256, com validade de 8 horas
- Limite de tentativas de login por IP
- Validação de todos os dados de entrada com Zod
- Cabeçalhos de segurança com Helmet e CORS restrito às origens configuradas
- Usuário do banco com permissões apenas no banco da aplicação
- Conexão com o MySQL usando a chave pública confiável do servidor, sem baixá-la pela rede
- Erros internos nunca expostos nas respostas