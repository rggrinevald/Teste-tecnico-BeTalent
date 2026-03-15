# Payment API — Multi-Gateway

API RESTful de gerenciamento de pagamentos multi-gateway, desenvolvida com **AdonisJS 6** (TypeScript) e **Prisma 5** + **MySQL**.

---

## Requisitos

### Para rodar com Docker (recomendado)

- [Docker](https://www.docker.com/) 24+
- [Docker Compose](https://docs.docker.com/compose/) v2+

### Para rodar localmente

- [Node.js](https://nodejs.org/) 22+
- [MySQL](https://www.mysql.com/) 8+ rodando localmente

---

## Como instalar e rodar

### Opção 1 — Docker Compose (recomendado)

Sobe a aplicação, o banco MySQL e os mocks dos gateways de uma só vez:

```bash
docker compose up --build
```

A API ficará disponível em `http://localhost:3333`.

> O Docker Compose já configura todas as variáveis de ambiente, executa o `prisma db push` e os seeds (usuarios, produtos e clientes) automaticamente na inicialização.

---

### Opção 2 — Localmente

**1. Instale as dependências:**

```bash
npm install
```

**2. Configure as variáveis de ambiente:**

```bash
cp .env.example .env
```

Edite o `.env` com suas configurações:

```env
TZ=UTC
PORT=3333
HOST=localhost
LOG_LEVEL=info
APP_KEY=<gere com: node ace generate:key>
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root
DB_DATABASE=payment_api

DATABASE_URL=mysql://root:root@127.0.0.1:3306/payment_api

GATEWAY1_URL=http://localhost:3001
GATEWAY2_URL=http://localhost:3002
```

**3. Crie o banco e aplique o schema:**

```bash
npx prisma db push
```

**4. Execute as migrations do sistema de autenticação:**

```bash
node ace migration:run
```

**5. Popule o banco com os dados iniciais:**

```bash
node ace db:seed
```

Isso cria um usuário para cada role, 5 clientes e 5 produtos de exemplo:

users
| Role | Email | Senha |
|---------|----------------------|------------|
| ADMIN | admin@betalent.com | admin123 |
| MANAGER | manager@betalent.com | manager123 |
| FINANCE | finance@betalent.com | finance123 |
| USER | user@betalent.com | user123 |

clients
| Name | Email |
|-----------------|---------------------------|
| João Silva | joao.silva@email.com |
| Maria Souza | ana.lima@email.com |
| Carlos Oliveira | carlos.oliveira@email.com |
| Ana Lima | ana.lima@email.com |
| Pedro Santos | pedro.santos@email.com |

products
| Name | amount |
|-----------|--------|
| Produto 1 | 1990 |
| Produto 2 | 2990 |
| Produto 3 | 4990 |
| Produto 4 | 9990 |
| Produto 5 | 14990 |

**6. Suba os mocks dos gateways (em outro terminal):**

```bash
docker run -p 3001:3001 -p 3002:3002 matheusprotzen/gateways-mock
```

**7. Inicie a aplicação:**

```bash
npm run dev
```

---

## Detalhamento de Rotas

### Autenticação

Todas as rotas privadas exigem o header:

```
Authorization: Bearer <token>
```

O token é obtido na rota de login.

---

### Rotas Públicas

#### Login

```
POST /login
```

**Parâmetros do Body:**

| Campo      | Tipo   | Obrigatório | Descrição                    |
| ---------- | ------ | ----------- | ---------------------------- |
| `email`    | string | Sim         | E-mail cadastrado do usuário |
| `password` | string | Sim         | Senha do usuário             |

**Exemplo:**

```json
{
  "email": "admin@example.com",
  "password": "senha123"
}
```

**Resposta 200:**

```json
{
  "type": "bearer",
  "token": "oat_...",
  "userId": 1
}
```

---

#### Realizar uma compra

```
POST /transactions
```

O valor total é calculado automaticamente no back-end com base nos produtos e quantidades informados. Nenhum valor monetário é aceito diretamente pelo cliente.

**Body:**

```json
{
  "clientId": 1,
  "products": [
    { "id": 1, "quantity": 2 },
    { "id": 3, "quantity": 1 }
  ],
  "card": {
    "number": "5569000000006063",
    "cvv": "010"
  }
}
```

**Resposta 201:**

```json
{
  "id": 10,
  "clientId": 1,
  "gatewayId": 1,
  "externalId": "abc-123",
  "status": "PAID",
  "amount": 5000,
  "cardLastNumbers": "6063",
  "products": [...]
}
```

> A API tenta o Gateway 1 primeiro (menor prioridade). Em caso de falha, tenta o Gateway 2. Se ambos falharem, retorna erro.

---

### Rotas Privadas — Gateways

> Acesso restrito: **ADMIN**

#### Ativar / Desativar gateway

```
PUT /gateways/:id/toggle
```

**Resposta 200:** objeto do gateway com o campo `isActive` alternado.

#### Alterar prioridade do gateway

```
PUT /gateways/:id/priority
```

**Body:**

```json
{ "priority": 2 }
```

**Resposta 200:** objeto do gateway com a nova prioridade.

---

### Rotas Privadas — Usuários

> Acesso restrito: **ADMIN**, **MANAGER**

#### Listar usuários

```
GET /users
```

**Resposta 200:** array de usuários (senha não é retornada).

#### Criar usuário

```
POST /users
```

**Body:**

```json
{
  "email": "novo@example.com",
  "password": "senha123",
  "role": "USER"
}
```

Roles disponíveis: `ADMIN`, `MANAGER`, `FINANCE`, `USER`.

**Resposta 201:** objeto do usuário criado (sem senha).

#### Detalhe do usuário

```
GET /users/:id
```

**Resposta 200:** objeto do usuário. `404` se não encontrado.

#### Atualizar usuário

```
PUT /users/:id
```

**Body** (todos os campos são opcionais):

```json
{
  "email": "atualizado@example.com",
  "password": "novasenha",
  "role": "MANAGER"
}
```

**Resposta 200:** objeto do usuário atualizado.

#### Remover usuário

```
DELETE /users/:id
```

**Resposta 204:** sem corpo.

---

### Rotas Privadas — Produtos

> Acesso restrito: **ADMIN**, **MANAGER**, **FINANCE**

#### Listar produtos

```
GET /products
```

**Resposta 200:** array de produtos.

#### Criar produto

```
POST /products
```

**Body:**

```json
{
  "name": "Produto X",
  "amount": 2990
}
```

> `amount` é o valor em centavos.

**Resposta 201:** objeto do produto criado.

#### Detalhe do produto

```
GET /products/:id
```

**Resposta 200:** objeto do produto. `404` se não encontrado.

#### Atualizar produto

```
PUT /products/:id
```

**Body** (todos os campos são opcionais):

```json
{
  "name": "Novo Nome",
  "amount": 3500
}
```

**Resposta 200:** objeto do produto atualizado.

#### Remover produto

```
DELETE /products/:id
```

**Resposta 204:** sem corpo.

---

### Rotas Privadas — Clientes

> Acesso restrito: **todos os usuários autenticados**

#### Listar clientes

```
GET /clients
```

**Resposta 200:** array de clientes.

#### Detalhe do cliente com suas compras

```
GET /clients/:id
```

**Resposta 200:** objeto do cliente com todas as suas transações (incluindo produtos e gateway utilizado). `404` se não encontrado.

---

### Rotas Privadas — Transações

> Acesso restrito: **todos os usuários autenticados** (exceto reembolso)

#### Listar transações

```
GET /transactions
```

**Resposta 200:** array de transações com cliente, gateway e produtos.

#### Detalhe de uma transação

```
GET /transactions/:id
```

**Resposta 200:** objeto da transação completo. `404` se não encontrado.

#### Reembolsar uma transação

> Acesso restrito: **ADMIN**, **FINANCE**

```
POST /transactions/:id/refund
```

Executa o estorno diretamente no gateway que processou a compra e marca a transação como `REFUNDED`.

**Resposta 200:** objeto da transação com status atualizado.

Possíveis erros:

- `400` — transação não encontrada, já reembolsada ou gateway recusou o estorno.
- `403` — usuário sem permissão.

---

## Outras Informações Relevantes

### Lógica Multi-Gateway

Os gateways são gerenciados pelo banco de dados (tabela `gateways`). A ordem de tentativa segue o campo `priority` (menor valor = maior prioridade). Apenas gateways com `isActive = true` são considerados.

- **Gateway 1** autentica via `POST /login` e usa Bearer token nas demais requisições.
- **Gateway 2** autentica via headers `Gateway-Auth-Token` e `Gateway-Auth-Secret`.

Para adicionar um novo gateway no futuro, basta implementar a interface `GatewayInterface` em `app/services/` e registrá-lo no `PaymentService` — sem necessidade de alterar nenhum outro código.

### Roles de Usuário

| Role      | Permissões                                                                |
| --------- | ------------------------------------------------------------------------- |
| `ADMIN`   | Acesso total — gerencia gateways, usuários, produtos e realiza reembolsos |
| `MANAGER` | Gerencia usuários e produtos                                              |
| `FINANCE` | Gerencia produtos e realiza reembolsos                                    |
| `USER`    | Consulta clientes e transações; realiza compras                           |

### Segurança e Dados Sensíveis

- Senhas são armazenadas com hash (bcrypt via `@adonisjs/core/services/hash`).
- O número completo do cartão **nunca é armazenado** — apenas os últimos 4 dígitos.
- Credenciais dos gateways são gerenciadas via variáveis de ambiente.

### Valores Monetários

Todos os valores (`amount`) são armazenados e trafegados em **centavos** (inteiros), evitando problemas de arredondamento com ponto flutuante.

### Ao Aplicador

Uma breve explicação sobre o projeto e as tecnologias escolhidas para fazer.

Prisma: Eu escolhi essa técnologia pois estou mais familiarizado com ela e ja uso em alguns projetos pessoais e tenho mais facilidade de uso, porem caso necessario utilizar outro ORM eu aprendo muito rapido a mexer com a mesma.

Node: Tambem escolhida pela familiaridade, mas tambem tenho um bom conhecimento em PHP.

Todo o projeto foi desenvolvido e documentado com o Swagger (`/docs` - com UI e `/swagger` - JSON) para facilitar os teste. PS: eu utilizei uma biblioteca chamada adonis-autoswagger para gerar o Swagger e fiz algumas correções manuais pois estava com uma falha na hora de criar os Params e o Body dos endpoints

Eu começei a fazer algumas coisas do Nivel 3 mas devido ao tempo resolvi parar, pois vi que nao daria tempo de entregar o projeto completo (ficou faltando apenas o TDD).

Basicamente é isso agradeço a oportunidade de demonstrar meu conhecimento e fico no aguardo do retorno tenha um otimo dia!
