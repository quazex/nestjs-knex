# NestJS Knex Module

Core features:

- Based on [Knex library for NodeJS](https://github.com/knex/knex);
- Covered with unit and e2e tests;
- Basic module without unnecessary boilerplate.

## Installation

To install the package, run:

```sh
npm install @quazex/nestjs-knex knex
```

## Usage

### Importing the Module

To use the Knex module in your NestJS application, import it into your root module (e.g., `AppModule`).

```typescript
import { Module } from '@nestjs/common';
import { KnexModule } from '@quazex/nestjs-knex';

@Module({
    imports: [
        KnexModule.forRoot({
            client: 'pg',
            connection: {
                host: 'localhost',
                port: 5432,
                user: 'test',
                password: 'test',
                database: 'test',
            },
        }),
    ],
})
export class AppModule {}
```

### Using Knex Service

Once the module is registered, you can inject instance of the `Knex` into your providers:

```typescript
import { Injectable } from '@nestjs/common';
import { InjectKnex } from '@quazex/nestjs-knex';
import { Knex } from 'knex';

@Injectable()
export class DatabaseService {
    constructor(@InjectKnex() private readonly client: Knex) {}

    async insert(document: object) {
        await this.client('table').insert(document);
    }

    async select(id: string) {
        return await this.client('table').select('*').where({ id }).first();
    }
}
```

### Async Configuration

If you need dynamic configuration, use `forRootAsync`:

```typescript
import { Module } from '@nestjs/common';
import { KnexModule } from '@quazex/nestjs-knex';

@Module({
    imports: [
        KnexModule.forRootAsync({
            useFactory: async(config: SomeConfigProvider) => ({
                client: 'pg',
                connection: {
                    host: config.PG_HOST,
                    port: config.PG_PORT,
                    user: config.PG_USER,
                    password: config.PG_PASSWORD,
                    database: config.PG_DATABASE,
                },
            }),
            inject: [
                SomeConfigProvider,
            ],
        }),
    ],
})
export class AppModule {}
```

### Connection and graceful shutdown

The module closes the client on shutdown, after the HTTP server has stopped, so you don't need to close it yourself. Enable shutdown hooks to run this on process signals such as `SIGTERM`. You can read more about lifecycle hooks on the NestJS [documentation page](https://docs.nestjs.com/fundamentals/lifecycle-events#application-shutdown).

```typescript
// main.ts
const app = await NestFactory.create(AppModule);

// Starts listening for shutdown hooks
app.enableShutdownHooks(); // <<<

await app.listen(process.env.PORT ?? 3000);
```

## License

MIT
