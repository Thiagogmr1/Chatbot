import '@testing-library/jest-dom';

import { render, screen, fireEvent } from '@testing-library/react';
import { useContext } from 'react';
import AuthContext, { AuthProvider } from '../../hooks/AuthProvider'; 

const TestComponent = () => {
  const { auth, setAuth } = useContext(AuthContext) as any;

  return (
    <div>
      {/* Exibimos o valor do auth na tela para validar */}
      <span data-testid="auth-value">{JSON.stringify(auth)}</span>
      
      {/* Botão para testar a função de login */}
      <button onClick={() => setAuth({ user: 'Admin' })}>
        Logar
      </button>
    </div>
  );
};

describe('AuthProvider', () => {
  it('deve renderizar os filhos sem quebrar', () => {
    render(
      <AuthProvider>
        <h1>Filho de Teste</h1>
      </AuthProvider>
    );

    expect(screen.getByText('Filho de Teste')).toBeInTheDocument();
  });

  it('deve iniciar com objeto vazio', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    // Verifica se iniciou como {}
    expect(screen.getByTestId('auth-value').textContent).toBe('{}');
  });

  it('deve atualizar o estado ao chamar setAuth', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    // Clica no botão
    const button = screen.getByText('Logar');
    fireEvent.click(button);

    // Verifica se o texto mudou para incluir o dado novo
    expect(screen.getByTestId('auth-value').textContent).toContain('Admin');
  });
});