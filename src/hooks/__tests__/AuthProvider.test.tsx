import '@testing-library/jest-dom';
import { useContext } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import AuthContext, { AuthProvider } from '../AuthProvider'; 

const TestComponent = () => {
  const { auth, setAuth } = useContext(AuthContext) as any;

  return (
    <div>
      <span data-testid="auth-value">{JSON.stringify(auth)}</span>
      <button onClick={() => setAuth({ user: 'Admin', role: 'QA' })}>
        Logar
      </button>
    </div>
  );
};

describe('AuthProvider', () => {
  it('deve renderizar os filhos corretamente', () => {
    render(
      <AuthProvider>
        <h1>Conteúdo do Filho</h1>
      </AuthProvider>
    );

    expect(screen.getByText('Conteúdo do Filho')).toBeInTheDocument();
  });

  it('deve fornecer o estado inicial vazio', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('auth-value').textContent).toBe('{}');
  });

  it('deve atualizar o estado ao chamar setAuth', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const button = screen.getByText('Logar');
    fireEvent.click(button);

    expect(screen.getByTestId('auth-value').textContent).toContain('Admin');
  });
});