import { afterEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError, toQueryString } from './client'

afterEach(() => vi.unstubAllGlobals())

function stubFetch(status: number, body: unknown) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })))
}

describe('toQueryString', () => {
  it('omits empty and undefined values', () => {
    expect(toQueryString({ country: 'IN', department: '', q: undefined, page: 2 })).toBe('?country=IN&page=2')
    expect(toQueryString({})).toBe('')
  })
})

describe('api', () => {
  it('raises ApiError with field errors on 422', async () => {
    stubFetch(422, { errors: { full_name: ["can't be blank"] } })

    const error = await api.createEmployee({} as never).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(422)
    expect(error.fieldErrors).toEqual({ full_name: ["can't be blank"] })
  })

  it('unwraps the employee from a successful response', async () => {
    stubFetch(200, { data: { id: 1, full_name: 'Ada' } })

    await expect(api.getEmployee(1)).resolves.toEqual({ id: 1, full_name: 'Ada' })
  })
})
