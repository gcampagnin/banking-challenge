# Banking Challenge — Clean Architecture (Fastify + PostgreSQL + Redis + RabbitMQ)

Este monorepo contém dois microsserviços:

- **users-service**: cadastro de usuários e contas, detalhes bancários, cache Redis, eventos RabbitMQ.
- **transactions-service**: criação e consulta de transações, consumo de eventos.

## Infraestrutura

`docker-compose.yml` sobe:
- `db_users` (Postgres) — porta 5433
- `db_tx` (Postgres) — porta 5434
- `redis` — porta 6379
- `rabbitmq` (com UI) — portas 5672 e 15672
- `adminer` — porta 8080

## Subindo tudo

```bash
docker compose up -d
```

### Users Service
```bash
cd services/users-service
cp .env.example .env
npm i
npm run migrate
npm run dev
# Swagger: http://localhost:4001/docs
```

### Transactions Service
```bash
cd services/transactions-service
cp .env.example .env
npm i
npm run migrate
npm run dev
# Swagger: http://localhost:4002/docs
```

## Fluxo de demonstração (resumo)

1. `POST /signup` → cria usuário
2. `POST /account` → cria conta para usuário
3. `GET /api/users/:userId` → obtém detalhes (user + account, com cache)
4. `PATCH /api/users/:userId` → atualiza (email, address, bankingDetails) e publica evento
5. `POST /api/transactions` → cria transação (publica evento)
6. `GET /api/transactions/:transactionId` / `GET /api/transactions/user/:userId`

Credenciais RabbitMQ UI: `guest/guest` em http://localhost:15672
Adminer: http://localhost:8080
