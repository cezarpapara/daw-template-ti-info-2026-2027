import { useEffect, useState } from 'react'

// Hook = functie React reutilizabila care foloseste state/efecte.

// Seteaza titlul din tab-ul browserului (important si pentru cititoarele de ecran)
export function usePageTitle(title) {
  useEffect(() => {
    document.title = `${title} · Task Manager`
  }, [title])
}

// Tema (luminoasa / intunecata), salvata in localStorage ca sa ramana dupa refresh.
// La prima vizita se respecta preferinta sistemului de operare.
export function useTheme() {
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme ?? 'light',
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  return [theme, toggleTheme]
}

// Intarzie o valoare (ex: textul cautat), ca sa nu trimitem o cerere la fiecare tasta apasata
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer) // anuleaza timer-ul daca valoarea se schimba din nou
  }, [value, delay])

  return debounced
}
