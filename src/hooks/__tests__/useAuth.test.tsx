import { renderHook, act } from '@testing-library/react';
import useAuth from '../useAuth';
import { AuthProvider } from '../AuthProvider';

describe('useAuth Hook', () => {
  it('deve retornar o valor inicial do contexto', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });
    expect(result.current.auth).toEqual({});
  });

  it('deve conseguir atualizar o estado (integração)', () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    act(() => {
      (result.current as any).setAuth({ user: 'Fernando' });
    });

    expect(result.current.auth).toEqual({ user: 'Fernando' });
  });
});