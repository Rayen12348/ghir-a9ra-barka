import { createStore } from 'redux';

const initialState = {
  user: { name: '', logged: false },
  panier: [],
  compteur: 0,
};

function reducer(state = initialState, action) {
  switch (action.type) {
    case 'INCREMENT':
      return { ...state, compteur: state.compteur + 1 };
    case 'DECREMENT':
      return { ...state, compteur: state.compteur - 1 };
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'ADD_ITEM':
      return { ...state, panier: [...state.panier, action.payload] };
    default:
      return state;
  }
}

export const store = createStore(reducer);
