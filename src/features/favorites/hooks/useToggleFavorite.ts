import { useMutation, useQueryClient } from '@tanstack/react-query'

import { vacancyKeys, type VacanciesPage, type Vacancy } from '@/features/vacancies'

import { addFavorite, removeFavorite } from '../api'

export type ToggleFavoriteVariables = {
  id: number
  // The state to switch to, not the current one.
  isFavorite: boolean
}

const TOGGLE_FAVORITE_KEY = ['favorites', 'toggle'] as const

const withFavorite = (vacancy: Vacancy, id: number, isFavorite: boolean): Vacancy =>
  vacancy.id === id ? { ...vacancy, isFavorite } : vacancy

export const useToggleFavorite = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: TOGGLE_FAVORITE_KEY,
    mutationFn: ({ id, isFavorite }: ToggleFavoriteVariables) =>
      isFavorite ? addFavorite(id) : removeFavorite(id),

    onMutate: async ({ id, isFavorite }) => {
      // An in-flight refetch could overwrite the optimistic update with stale data.
      await queryClient.cancelQueries({ queryKey: vacancyKeys.all })

      const previousLists = queryClient.getQueriesData<VacanciesPage>({
        queryKey: vacancyKeys.lists(),
      })
      const previousDetail = queryClient.getQueryData<Vacancy>(vacancyKeys.detail(id))

      // Every cached list (any filters, any page) and the details entry are updated together.
      queryClient.setQueriesData<VacanciesPage>({ queryKey: vacancyKeys.lists() }, (page) =>
        page
          ? { ...page, items: page.items.map((vacancy) => withFavorite(vacancy, id, isFavorite)) }
          : page,
      )
      queryClient.setQueryData<Vacancy>(vacancyKeys.detail(id), (vacancy) =>
        vacancy ? { ...vacancy, isFavorite } : vacancy,
      )

      return { previousLists, previousDetail }
    },

    onError: (_error, { id }, context) => {
      if (!context) return
      context.previousLists.forEach(([queryKey, page]) => {
        queryClient.setQueryData(queryKey, page)
      })
      queryClient.setQueryData(vacancyKeys.detail(id), context.previousDetail)
    },

    onSettled: async () => {
      // With rapid toggles, only the last settled mutation refetches, so earlier
      // responses cannot overwrite the optimistic state of the ones still in flight.
      // That last one may belong to another vacancy, so every details entry is refreshed.
      if (queryClient.isMutating({ mutationKey: TOGGLE_FAVORITE_KEY }) > 1) return

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: vacancyKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: vacancyKeys.details() }),
      ])
    },
  })
}
