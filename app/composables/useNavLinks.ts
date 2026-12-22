export function useNavLinks() {
  const { t } = useI18n()
  const localePath = useLocalePath()
  return computed(() => [
    { to: localePath('home'), label: t('nav.home'), name: 'home' },
    { to: { path: localePath('home'), hash: '#categories' }, label: t('nav.categories'), name: 'categories' },
    { to: localePath('map'), label: t('nav.map'), name: 'map' },
    { to: localePath('credits'), label: t('nav.credits'), name: 'credits' },
  ])
}
