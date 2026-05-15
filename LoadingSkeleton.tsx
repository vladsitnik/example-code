import { MemoryRouter } from 'react-router-dom'
import { QueryParamProvider } from 'use-query-params'
import { ReactRouter6Adapter } from 'use-query-params/adapters/react-router-6'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'

import SkeletonLoader from '.'

const queryClient = new QueryClient()

describe('SkeletonLoader', () => {
  it('renders the skeleton loader correctly', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <QueryParamProvider adapter={ReactRouter6Adapter}>
            <SkeletonLoader />
          </QueryParamProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    )
  })
})
