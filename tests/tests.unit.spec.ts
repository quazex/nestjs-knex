import { Faker, faker } from '@faker-js/faker'
import { Injectable, Module, ValueProvider } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { afterEach, beforeEach, describe, expect, test, vi, type Mock } from 'vitest'
import { KnexProviders, KnexTokens } from '../source'
import { KnexConfigFactory } from '../source/knex.interfaces'
import { KnexModule } from '../source/knex.module'
import type { Knex } from 'knex'

describe('Knex > Unit', () => {
  // Клиент подменяется шпионом, а не vi.mock('knex'): при isolate: false мок модуля протёк бы в другие файлы
  beforeEach(() => {
    vi.spyOn(KnexProviders, 'getClient').mockReturnValue({
      provide: KnexTokens.CLIENT,
      useFactory: () => ({
        destroy: vi.fn(),
      }) as unknown as Knex,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('forRoot()', async() => {
    const tBuilder = Test.createTestingModule({
      imports: [
        KnexModule.forRoot({
          client: 'pg',
          connection: {
            host: faker.internet.domainName(),
            port: faker.internet.port(),
            user: faker.person.firstName(),
            password: faker.internet.password(),
            database: faker.string.alpha({ casing: 'lower' }),
          },
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(KnexModule)
    expect(oModule).toBeDefined()

    await tFixture.close()
  })

  test('forRootAsync with useFactory()', async() => {
    const configToken = faker.word.adjective()
    const provider: ValueProvider<Faker> = {
      provide: configToken,
      useValue: faker,
    }

    @Module({
      providers: [provider],
      exports: [provider],
    })
    class ConfigModule {}

    const tBuilder = Test.createTestingModule({
      imports: [
        KnexModule.forRootAsync({
          imports: [ConfigModule],
          useFactory: (f: Faker) => ({
            client: 'pg',
            connection: {
              host: f.internet.domainName(),
              port: f.internet.port(),
              user: f.person.firstName(),
              password: f.internet.password(),
              database: f.string.alpha({ casing: 'lower' }),
            },
          }),
          inject: [configToken],
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(KnexModule)
    expect(oModule).toBeInstanceOf(KnexModule)

    await tFixture.close()
  })

  test('forRootAsync with useExisting()', async() => {
    @Injectable()
    class KnexConfig implements KnexConfigFactory {
      public createKnexConfig(): Knex.Config {
        return {
          client: 'pg',
          connection: {
            host: faker.internet.domainName(),
            port: faker.internet.port(),
            user: faker.person.firstName(),
            password: faker.internet.password(),
            database: faker.string.alpha({ casing: 'lower' }),
          },
        }
      }
    }

    @Module({
      providers: [KnexConfig],
      exports: [KnexConfig],
    })
    class ConfigModule {}

    const tBuilder = Test.createTestingModule({
      imports: [
        KnexModule.forRootAsync({
          imports: [ConfigModule],
          useExisting: KnexConfig,
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    const oModule = tFixture.get(KnexModule)
    expect(oModule).toBeInstanceOf(KnexModule)

    await tFixture.close()
  })

  test('Closes client after HTTP server on shutdown', async() => {
    const tBuilder = Test.createTestingModule({
      imports: [
        KnexModule.forRoot({
          client: 'pg',
        }),
      ],
    })
    const tFixture = await tBuilder.compile()

    // В dispose() Nest останавливает HTTP сервер и микросервисы
    const dispose = vi.spyOn(tFixture as unknown as { dispose: () => Promise<void> }, 'dispose')
    const client = tFixture.get<{ destroy: Mock }>(KnexTokens.CLIENT)

    await tFixture.close()

    expect(client.destroy).toHaveBeenCalledOnce()
    expect(client.destroy).toHaveBeenCalledAfter(dispose)
  })
})
