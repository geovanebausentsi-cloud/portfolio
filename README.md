# Portfólio

Site de portfólio pessoal com navegação inspirada nos menus do PlayStation 2, para exibir projetos e criações.

## Partes do projeto

| Pasta | O que é | Tecnologias | Documentação |
|---|---|---|---|
| [`backend`](backend) | API, autenticação e banco de dados | Node.js 26, Express 5, TypeScript 7, MySQL 9.7, TypeORM | [README do back-end](backend/README.md) |
| [`frontend`](frontend) | Site e painel de administração *(em desenvolvimento)* | Next.js 16, React 19, TypeScript, Tailwind CSS | [README do front-end](frontend/README.md) |

## Estrutura

```
portfolio/
├── backend/    # API (porta 3333)
└── frontend/   # site (porta 3000)
```

## Rodando o projeto

Cada parte roda no seu próprio terminal:

```bash
# Terminal 1
cd backend
npm run build
npm start

# Terminal 2
cd frontend
npm run dev
```

As instruções completas de instalação ficam no README de cada parte.

## Destaques

- Separação em camadas no back-end, seguindo princípios **SOLID** e **GRASP**
- Testes automatizados com **Jest** e **Supertest**
- Autenticação com **Argon2id**, sessões com prazo e limite de tentativas de login
- Banco versionado com **migrations**