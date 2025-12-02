import FiltrarAlunos, { removerAcentos } from '../filtroAlunos';
const listaAlunosMock = [
    { id: 1, name: 'Thiago Gabriel Marques' },
    { id: 2, name: 'João da Silva' },
    { id: 3, name: 'Ana Souza' },
    { id: 4, name: 'Érico Veríssimo' },
];

describe('Funcionalidade de Busca (FiltrarAlunos)', () => {
    describe('removerAcentos', () => {
        it('deve remover acentos comuns', () => {
            expect(removerAcentos('João')).toBe('Joao');
            expect(removerAcentos('Ações')).toBe('Acoes');
            expect(removerAcentos('Érico')).toBe('Erico');
        });

        it('não deve alterar texto sem acentos', () => {
            expect(removerAcentos('Teste')).toBe('Teste');
        });
    });

    // 2. Testamos a lógica principal
    describe('FiltrarAlunos', () => {
        it('deve retornar a lista completa se a busca for vazia', () => {
            const resultado = FiltrarAlunos(listaAlunosMock as any, '');
            expect(resultado).toHaveLength(4);
        });

        it('deve encontrar um aluno pelo primeiro name (ignorando Case)', () => {
            const resultado = FiltrarAlunos(listaAlunosMock as any, 'thiago');
            
            expect(resultado).toHaveLength(1);
            expect(resultado[0].name).toBe('Thiago Gabriel Marques');
        });

        it('deve ignorar acentos na busca', () => {
            const resultado = FiltrarAlunos(listaAlunosMock as any, 'joao');
            
            expect(resultado).toHaveLength(1);
            expect(resultado[0].name).toBe('João da Silva');
        });

        it('deve funcionar com busca composta (Nome + Parte do Sobrenome)', () => {
            const resultado = FiltrarAlunos(listaAlunosMock as any, 'Thiago Marq');
            
            expect(resultado).toHaveLength(1);
        });

        it('deve funcionar independente da ordem das palavras', () => {
            const resultado = FiltrarAlunos(listaAlunosMock as any, 'Silva João');
            
            expect(resultado).toHaveLength(1);
        });

        it('NÃO deve encontrar se uma das palavras da busca não der match', () => {
            const resultado = FiltrarAlunos(listaAlunosMock as any, 'Thiago Xavier');
            
            expect(resultado).toHaveLength(0);
        });

        it('deve limpar espaços extras do usuário', () => {
            const resultado = FiltrarAlunos(listaAlunosMock as any, '  ana  ');
            
            expect(resultado).toHaveLength(1);
            expect(resultado[0].name).toBe('Ana Souza');
        });
    });
});