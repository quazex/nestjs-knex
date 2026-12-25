import { DynamicModule, OnApplicationShutdown } from '@nestjs/common'
import { InjectKnex } from './knex.decorators'
import { KnexAsyncOptions } from './knex.interfaces'
import { KnexProviders } from './knex.providers'
import type { Knex } from 'knex'

export class KnexModule implements OnApplicationShutdown {
  constructor(@InjectKnex() private readonly client: Knex) {}

  public async onApplicationShutdown(): Promise<void> {
    await this.client.destroy()
  }

  public static forRoot(options: Knex.Config): DynamicModule {
    const optionsProvider = KnexProviders.getOptions(options)
    const clientProvider = KnexProviders.getClient()

    const dynamicModule: DynamicModule = {
      module: KnexModule,
      global: true,
      providers: [
        optionsProvider,
        clientProvider,
      ],
      exports: [
        clientProvider,
      ],
    }
    return dynamicModule
  }


  public static forRootAsync(asyncOptions: KnexAsyncOptions): DynamicModule {
    const optionsProvider = KnexProviders.getAsyncOptions(asyncOptions)
    const clientProvider = KnexProviders.getClient()

    const dynamicModule: DynamicModule = {
      module: KnexModule,
      global: true,
      imports: asyncOptions.imports,
      providers: [
        optionsProvider,
        clientProvider,
      ],
      exports: [
        clientProvider,
      ],
    }

    return dynamicModule
  }
}
