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

## Acessando o MySQL pelo terminal

No PowerShell, em qualquer pasta:

```powershell
& "C:\Program Files\MySQL\MySQL Server 9.7\bin\mysql.exe" -u portfolio_app -p portfolio
```

- `-u portfolio_app`: entra com o usuário da aplicação, que só tem acesso ao banco do portfólio (o uso normal no dia a dia).
- `-p`: pede a senha, que não aparece enquanto é digitada.
- `portfolio` no final: já abre direto nesse banco.

Quando aparecer `mysql>`, a conexão está aberta. Para sair, digite `EXIT;`.

Para tarefas de administrador (criar usuários, mudar permissões), entre com o `root`:

```powershell
& "C:\Program Files\MySQL\MySQL Server 9.7\bin\mysql.exe" -u root -p
```

Se aparecer o erro `Can't connect to MySQL server on 'localhost:3306'`, o serviço do MySQL está desligado. Para ligá-lo, em um PowerShell como administrador:

```powershell
net start MySQL97
```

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
| GET | `/api/admin/projects` | autenticado | Lista todos os projetos, inclusive rascunhos |
| GET | `/api/admin/projects/:id` | autenticado | Busca qualquer projeto pelo id |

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

## Como funcionam as sessões

Uma analogia com a **pulseira de uma festa**:

1. **Na entrada (login)**, a pessoa mostra o documento (e-mail e senha). O segurança confere e entrega uma **pulseira com um código único** (o token). No caderno, ele anota **uma versão embaralhada desse código** (o hash) e **até que horas** a pulseira vale (8 horas).
2. **Para entrar nas áreas restritas** (cadastrar, editar, apagar), basta mostrar a pulseira. O segurança embaralha o código do mesmo jeito e procura no caderno: se encontrar e ainda estiver no horário, libera a entrada. O documento não é pedido de novo.
3. **Na saída (logout)**, a linha do caderno é riscada. A pulseira continua no braço, mas não abre mais nada.
4. **Depois de 8 horas**, a linha vence sozinha e é preciso fazer login de novo.

| Festa | Sistema |
|---|---|
| Documento | e-mail e senha |
| Pulseira | o **token** devolvido no login |
| Caderno | a tabela **`sessions`** |
| Código embaralhado | o **`tokenHash`** (SHA-256) |
| Mostrar a pulseira | o cabeçalho **`Authorization: Bearer <token>`** |

O caderno guarda apenas o código embaralhado: se o banco vazar, não é possível fabricar pulseiras válidas a partir dele.

## Testando a API manualmente

Com o servidor ligado (`npm run build` e `npm start`).

### Rotas públicas (no navegador)

- `http://localhost:3333/health`
- `http://localhost:3333/api/projects`
- `http://localhost:3333/api/projects/<slug>`

### Rotas protegidas (no PowerShell)

**1. Login.** A senha é pedida com `Read-Host`, que esconde a digitação e não deixa a senha no histórico do terminal:

```powershell
$email = Read-Host "E-mail"
$senhaSegura = Read-Host "Senha" -AsSecureString
$senha = [System.Net.NetworkCredential]::new("", $senhaSegura).Password
$body = @{ email = $email; password = $senha } | ConvertTo-Json
$login = Invoke-RestMethod -Method Post -Uri http://localhost:3333/api/auth/login -ContentType "application/json; charset=utf-8" -Body $body
$headers = @{ Authorization = "Bearer $($login.token)" }
$login
```

**2. Listar todos os projetos**, inclusive rascunhos:

```powershell
Invoke-RestMethod -Uri http://localhost:3333/api/admin/projects -Headers $headers
```

**3. Cadastrar** um projeto como rascunho (anote o `id` da resposta):

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3333/api/projects -Headers $headers -ContentType "application/json; charset=utf-8" -Body '{"title":"Projeto de teste","slug":"projeto-de-teste","description":"Projeto criado para testar a API"}'
```

**4. Buscar** o projeto pelo id (troque `<id>` pelo id do projeto):

```powershell
Invoke-RestMethod -Uri http://localhost:3333/api/admin/projects/<id> -Headers $headers
```

**5. Editar**, publicando o projeto:

```powershell
Invoke-RestMethod -Method Patch -Uri http://localhost:3333/api/projects/<id> -Headers $headers -ContentType "application/json; charset=utf-8" -Body '{"isPublished":true}'
```

**6. Apagar:**

```powershell
Invoke-RestMethod -Method Delete -Uri http://localhost:3333/api/projects/<id> -Headers $headers
```

**7. Logout e limpeza das variáveis:**

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3333/api/auth/logout -Headers $headers
Remove-Variable senha, senhaSegura, body, login, headers
```

### Vendo as sessões no banco

Depois do login, no MySQL com o usuário da aplicação:

```sql
SELECT id, userId, tokenHash, expiresAt FROM sessions;
```

Depois do logout, a linha da sessão some.