import type { RouteObject } from 'react-router'
import { Layout } from './Layout'
import { HomePage } from '../pages/HomePage'
import { PreparePage } from '../pages/PreparePage'
import { CrossingPage } from '../pages/CrossingPage'
import { MuseumPage } from '../pages/MuseumPage'
import { ExhibitPage } from '../pages/ExhibitPage'
import { HuntPage } from '../pages/HuntPage'
import { ArrivalPage } from '../pages/ArrivalPage'
import { JuryPage } from '../pages/JuryPage'
import { NotFoundPage } from '../pages/NotFoundPage'

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/prepare', element: <PreparePage /> },
      { path: '/crossing', element: <CrossingPage /> },
      { path: '/crossing/museum', element: <MuseumPage /> },
      { path: '/crossing/museum/:exhibitId', element: <ExhibitPage /> },
      { path: '/crossing/hunt', element: <HuntPage /> },
      { path: '/arrival', element: <ArrivalPage /> },
      { path: '/jury', element: <JuryPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
