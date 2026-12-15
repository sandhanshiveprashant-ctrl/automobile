import { useCallback, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  fetchCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  placeOrder,
} from '../app/slices/cartSlice.js';

/** Cart state + actions in one hook. */
export default function useCart() {
  const dispatch = useDispatch();
  const { items, totalAmount, loading, error, lastOrder } = useSelector((state) => state.cart);

  const count = useMemo(() => items.reduce((n, i) => n + (i.qty || 0), 0), [items]);

  return {
    items,
    count,
    totalAmount,
    loading,
    error,
    lastOrder,
    load: useCallback(() => dispatch(fetchCart()), [dispatch]),
    addItem: useCallback((vehicleId, qty) => dispatch(addToCart({ vehicleId, qty })), [dispatch]),
    setQty: useCallback((vehicleId, qty) => dispatch(updateCartItem({ vehicleId, qty })), [dispatch]),
    remove: useCallback((vehicleId) => dispatch(removeCartItem(vehicleId)), [dispatch]),
    checkout: useCallback((payload) => dispatch(placeOrder(payload)), [dispatch]),
  };
}
