# Migración demo NestJS + DynamoDB + S3 + Lambda

Este proyecto fue adaptado para dejar de usar MySQL/TypeORM y correr como demo en AWS:

- API Gateway HTTP API
- Lambda Node.js 20
- DynamoDB provisionado 1 RCU / 1 WCU
- S3 para imágenes

## Importante sobre costos

No hay garantía absoluta de $0 en AWS. Para reducir riesgo:

1. Crea un AWS Budget con alerta de 1 USD.
2. No metas la Lambda en VPC.
3. No uses NAT Gateway.
4. Cuando termines pruebas ejecuta:

```bash
npm run remove:dev
```

## Instalar

```bash
npm install
cp .env.example .env
```

## Ejecutar local normal

Necesitas credenciales AWS configuradas si quieres usar DynamoDB/S3 reales:

```bash
npm run start:dev
```

## Ejecutar local simulando Lambda/API Gateway

```bash
npm run start:lambda
```

## Desplegar en AWS

```bash
export AWS_REGION=us-east-1
export JWT_SEED='cambia-este-secreto'
npm run deploy:dev
```

## Endpoints principales

Base local:

```txt
http://localhost:3000/api
```

Base Lambda con serverless-offline:

```txt
http://localhost:3000/api
```

### Auth

```txt
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/renew
GET  /api/auth/logout
POST /api/auth/changeStatus
GET  /api/auth/active-sessions
```

### Songs

```txt
POST /api/songs/upload
GET  /api/songs?page=1&limit=10&search=texto
GET  /api/songs/find?id=1
GET  /api/songs/masive
```

## Modelo DynamoDB

Tabla única:

```txt
pk                sk
USER#1            PROFILE
SONG#1            PROFILE
COUNTER#USER      COUNTER
COUNTER#SONG      COUNTER
```

GSI:

```txt
email-index, partition key: email
```

## Cambios principales

- Se quitaron `TypeOrmModule`, `Repository`, `mysql2` y entidades decoradas.
- `UsersService` ahora usa DynamoDB.
- `AuthService` y `JwtStrategy` ahora validan usuarios/sesiones desde DynamoDB.
- `SongsService` ahora guarda metadata en DynamoDB e imágenes en S3.
- Se agregó `src/lambda.ts` para Lambda.
- Se agregó `serverless.yml` para despliegue.
