import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import { QueryParamProvider } from 'use-query-params'
import { ReactRouter6Adapter } from 'use-query-params/adapters/react-router-6'

import * as searchApi from '@modules/search/api/profile'
import { ProfileType } from '@modules/search/types'
import { delay } from '@shared/utils'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'

import AssetsOverview, { AssetsOverviewProps } from '.'

jest.mock('@modules/search/api/profile')
jest.mock('@shared/hooks/useFeatureFlags', () => ({
  useFeatureFlags: () => ({
    hasAccessToChat: false,
    hasAccessToSearch: false,
    hasAccessToContacts: false,
    canSeeAttendees: false,
    cantInitiateChats: false,
    shouldUpgradeToPayingUser: true,
    hasAccessToAlerts: false,
    canDownloadShortlists: false,
    hasAccessToSavedSearch: false,
    hasAccessToEventFiltering: false,
    hasAccessToHistoryFiltering: false,
    hasUnlimitiedAccessToProfiles: false,
    hasAccessToPredictiveSearch: false,
    hasAccessToCompanyMeetings: false,
    hasAccessToMultipleShortlists: false,
    hasAccessToShortlists: false,
    canImportParticipants: false,
    canCopyProspects: false,
    canCreateCustomColumns: false,
    canFilterShortlist: true,
  }),
}))

const mockApi = (props = {}) => ({
  getAssets: jest
    .spyOn(searchApi, 'fetchEventGroupedAssetProfilesFn')
    .mockClear()
    // @ts-expect-error tests
    .mockResolvedValue({ result: [{ event: { name: 'MyName' }, items: [] }], total: 99, ...props }),
  getAssetsFilters: jest
    .spyOn(searchApi, 'fetchAllAssetFilters')
    .mockClear()
    .mockResolvedValue({
      events: [
        {
          name: 'MyName',
          id: 1,
          startDate: '2022-11-22T00:00:00.000Z',
          endDate: '2022-11-22T00:00:00.000Z',
          isRequestingEnabled: false,
        },
      ],
      ...props,
    }),
  fetchAttendees: jest
    .spyOn(searchApi, 'fetchAttendees')
    .mockClear()
    .mockResolvedValue({
      total: 1,
      event: {
        endDate: '2023-07-23T00:00:00.000Z',
        name: 'Event Name',
        logo: 'https://userfiles.com/event-logo.jpg',
        id: 3738,
        startDate: '2023-05-16T00:00:00.000Z',
        isRequestingEnabled: false,
      },
      result: [
        {
          '@type': ProfileType.delegate,
          id: 3249108,
          // @ts-expect-error temp
          latest: {
            title: 'Prof',
            firstName: 'Verdy',
            lastName: 'Abshire',
            profilePicture: 'https://userfiles.user-image.png',
            jobTitle: 'Legacy Directives Planner',
          },
        },
      ],
      ...props,
    }),
})

const queryClient = new QueryClient()

const renderComponent = (p: AssetsOverviewProps = {}) => {
  const defaultProps = { eventId: 1, companyId: 1 }
  const props = { ...defaultProps, ...p }

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <QueryParamProvider adapter={ReactRouter6Adapter}>
          {/* eslint-disable-next-line react/jsx-props-no-spreading */}
          <AssetsOverview {...props} />
        </QueryParamProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('AssetsOverview', () => {
  it('renders without crashing', () => {
    mockApi()
    renderComponent()
  })

  it('renders the tabs correctly', async () => {
    const { getAssets, getAssetsFilters } = mockApi({ facets: { [ProfileType.biotech]: 100, [ProfileType.medtech]: 20 } })

    renderComponent()
    await waitFor(() => expect(getAssetsFilters).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(getAssets).toHaveBeenCalledTimes(2))
    await delay(500)

    const tab1 = screen.getByText('Biotech/Pharma Products (100)')
    expect(tab1).toBeInTheDocument()

    const tab2 = screen.getByText('Medtech (20)')
    expect(tab2).toBeInTheDocument()
  })

  it('changes tabs by click', async () => {
    const { getAssets } = mockApi({ facets: { [ProfileType.biotech]: 100, [ProfileType.medtech]: 20 } })

    renderComponent()

    const tab1 = screen.getByText('Biotech/Pharma Products (100)')
    expect(tab1).toBeInTheDocument()

    const tab2 = screen.getByText('Medtech (20)')
    expect(tab2).toBeInTheDocument()

    fireEvent.click(tab2)

    await waitFor(() => {
      expect(getAssets).toHaveBeenCalledTimes(3)
    })
  })

  it.skip('handles pagination correctly', async () => {
    const { getAssets } = mockApi({ total: 99 })

    renderComponent()

    const [goToPage] = screen.getAllByLabelText('Go to page 2')

    fireEvent.click(goToPage)

    await waitFor(() => {
      expect(getAssets).toHaveBeenCalledTimes(3)
    })
  })
})
