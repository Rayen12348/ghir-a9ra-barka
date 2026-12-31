import { createStore } from 'redux';

const initialState = { logged: false, etudiant: null };

function reducer(state = initialState, action) {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, logged: true };
    case 'LOGOUT':
      return initialState;
    case 'SET_ETUDIANT':
      return { ...state, etudiant: action.payload };
    default:
      return state;
  }
}

export const store = createStore(reducer);
