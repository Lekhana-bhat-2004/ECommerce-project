
// Instead of writing this every time:
// const dispatch = useDispatch<AppDispatch>()
// const user = useSelector((state: RootState) => state.user)
//
// We write ONCE here:
// const dispatch = useAppDispatch()
// const user = useAppSelector(state => state.user)

import { useDispatch, useSelector } from 'react-redux'
import type { RootState, AppDispatch } from './store'

// useAppDispatch = typed version of useDispatch
// Use this to SEND actions to store
export const useAppDispatch = () => useDispatch<AppDispatch>()

// useAppSelector = typed version of useSelector
// Use this to READ state from store
export const useAppSelector = <T>(
  selector: (state: RootState) => T
): T => useSelector(selector)