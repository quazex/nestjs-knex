import { TestingContainers } from './global.containers'

const testingContainers = new TestingContainers()

export async function setup(): Promise<void> {
  await testingContainers.startPostgres()

  // Env прогона: выставляется до запуска воркеров, воркеры его наследуют
  process.env.POSTGRES_URI = testingContainers.postgresURI
}

export async function teardown(): Promise<void> {
  await testingContainers.stopPostgres()
}
