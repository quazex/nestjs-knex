import { test as base } from 'vitest'
import { TestingKnexApplication } from './testing.application'
import type { TTestingFixtures } from './tests.types'

export const test = base.extend<{ $worker: TTestingFixtures }>({
  knex: [
    async ({}, use) => {
      const application = new TestingKnexApplication()
      await application.init()
      await use(application)
      await application.close()
    },
    {
      scope: 'worker',
    },
  ],
})
