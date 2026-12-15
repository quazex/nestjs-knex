import { faker } from '@faker-js/faker'
import { describe, expect } from 'vitest'
import { test, TTestingDocument } from './testing'

describe('Knex > E2E', () => {
  test('Check connection', async({ knex }) => {
    const isHealth = await knex.service.ping()
    expect(isHealth).toBe(true)
  })

  test('Check write/read operations', async({ knex }) => {
    const document: TTestingDocument = {
      id: faker.string.uuid(),
      visits: faker.number.int({ min: 1_000, max: 10_000 }),
      list: [10, 1],
      updated: new Date(),
    }

    await knex.service.write(document)
    const reply = await knex.service.read(document.id)

    expect(reply).toBeDefined()
    expect(reply?.visits).toBe(document.visits)
  })
})
