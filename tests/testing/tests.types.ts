import type { TestingKnexApplication } from './testing.application'

export interface TTestingDocument {
  id: string
  visits: number
  list: number[]
  updated: Date
}

/**
 * Фикстуры на весь прогон: создаются по первому запросу на воркер и закрываются после всех файлов
 */
export interface TTestingFixtures {
  knex: TestingKnexApplication
}
