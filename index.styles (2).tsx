import { POneEvent } from '@modules/auth/hooks/types'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'

import DelegateSectionsList from './DelegateSectionsList'

jest.mock('@shared/hooks/useFeatureFlags', () => ({
  useFeatureFlags: () => ({
    hasAccessToMultipleShortlists: true,
    hasAccessToShortlists: true,
  }),
}))

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    // @ts-expect-error fix-typing
    t: key => key, // Mock translation function
  }),
}))

const queryClient = new QueryClient()

describe('DelegateSectionsList', () => {
  it('renders events list', () => {
    const mockEvents: POneEvent[] = [
      // @ts-expect-error fix-typing
      { id: 1, name: 'Event 1' },
      // @ts-expect-error fix-typing
      { id: 2, name: 'Event 2' },
    ]

    // useTranslation.mockReturnValue({
    //   t: (key: string) => key, // simple mock for t function
    // })

    render(
      <QueryClientProvider client={queryClient}>
        <DelegateSectionsList eventsList={mockEvents} companyId={123} onViewMoreClick={jest.fn()} allSectionsDisplayed={false} />
      </QueryClientProvider>,
    )

    expect(screen.getByText('Event 1')).toBeInTheDocument()
    expect(screen.getByText('Event 2')).toBeInTheDocument()
  })

  it('calls onViewMoreClick when "View More" button is clicked', () => {
    // @ts-expect-error fix-typing
    const mockEvents: POneEvent[] = [{ id: 1, name: 'Event 1' }]

    const onViewMoreClick = jest.fn()

    // useTranslation.mockReturnValue({
    //   t: (key: string) => key, // simple mock for t function
    // })

    render(
      <QueryClientProvider client={queryClient}>
        <DelegateSectionsList
          eventsList={mockEvents}
          companyId={123}
          onViewMoreClick={onViewMoreClick}
          allSectionsDisplayed={false}
        />
      </QueryClientProvider>,
    )

    const viewMoreButton = screen.getByText('VIEW_MORE_EVENTS')
    fireEvent.click(viewMoreButton)

    expect(onViewMoreClick).toHaveBeenCalledTimes(1)
  })

  it('does not render "View More" button when all sections are displayed', () => {
    // @ts-expect-error fix-typing
    const mockEvents: POneEvent[] = [{ id: 1, name: 'Event 1' }]

    render(
      <QueryClientProvider client={queryClient}>
        <DelegateSectionsList eventsList={mockEvents} companyId={123} onViewMoreClick={jest.fn()} allSectionsDisplayed />
      </QueryClientProvider>,
    )

    expect(screen.queryByText('VIEW_MORE_EVENTS')).toBeNull()
  })
})
