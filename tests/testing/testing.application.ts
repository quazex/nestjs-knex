import { Test, TestingModule } from '@nestjs/testing'
import { KnexModule } from '../../source/knex.module'
import { TestingKnexService } from './testing.service'

/**
 * Тестовое приложение с модулем Knex: подключается к контейнеру из global setup
 */
export class TestingKnexApplication {
  #instance: TestingModule

  public async init(): Promise<void> {
    const tModule = Test.createTestingModule({
      imports: [
        KnexModule.forRoot({
          client: 'pg',
          connection: process.env.POSTGRES_URI,
        }),
      ],
      providers: [
        TestingKnexService,
      ],
    })

    this.#instance = await tModule.compile()
    this.#instance.enableShutdownHooks()

    await this.#instance.init()
  }

  public get instance(): TestingModule {
    return this.#instance
  }

  public get service(): TestingKnexService {
    return this.#instance.get(TestingKnexService)
  }

  public async close(): Promise<void> {
    await this.#instance.close()
  }
}
