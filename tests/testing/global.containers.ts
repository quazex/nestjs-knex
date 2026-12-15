import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql'

export class TestingContainers {
  #setupLogger = console

  #postgresContainer: PostgreSqlContainer
  #postgresStarted: StartedPostgreSqlContainer

  constructor() {
    // Порт хоста выбирает testcontainers, адрес подключения — из getConnectionUri()
    this.#postgresContainer = new PostgreSqlContainer('postgres:18.3')
      .withReuse()
  }

  public async startPostgres(): Promise<void> {
    this.#setupLogger.info('🚀 Starting Postgres test container...')
    this.#postgresStarted = await this.#postgresContainer.start()
    this.#setupLogger.info('✅ Postgres container started')
  }

  public get postgresURI(): string {
    return this.#postgresStarted.getConnectionUri()
  }

  public async stopPostgres(): Promise<void> {
    await this.#postgresStarted?.stop()
    this.#setupLogger.info('✅ Postgres container stopped successfully')
  }
}
