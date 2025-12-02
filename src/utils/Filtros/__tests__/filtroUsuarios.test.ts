import filtrarUsuarios, { removerAcentos, type UserType } from '../filtroUsuarios';

// 1. Nomes simples
// 2. Nomes com acento
// 3. Usuários com RA
// 4. Usuários sem RA
const mockUsers: UserType[] = [
    { 
        name: 'Arthur Gabriel Peruchi', 
        ra: [{ value: '2023001' }] 
    },
    { 
        name: 'João da Silva', 
        ra: [{ value: '101020' }] 
    },
    { 
        name: 'Maria Oliveira', 
        // Testando usuário sem RA ou com lista vazia
        ra: [] 
    },
    { 
        name: 'Ana Souza', 
        ra: [{ value: 'A123' }, { value: 'B456' }] // Múltiplos RAs
    },
];

describe('Funcionalidade: Filtrar Usuários', () => {

    describe('removerAcentos (Helper)', () => {
        it('deve remover acentos corretamente', () => {
            expect(removerAcentos('João')).toBe('Joao');
            expect(removerAcentos('Águia')).toBe('Aguia');
            expect(removerAcentos('Çapato')).toBe('Capato');
        });
    });

    describe('filtrarUsuarios (Lógica Principal)', () => {

        // Testes de Busca Vazia
        it('deve retornar a lista completa se a busca for vazia', () => {
            const resultado = filtrarUsuarios(mockUsers, '');
            expect(resultado).toHaveLength(mockUsers.length);
        });

        // Testes de Busca por NOME
        it('deve encontrar usuário por parte do nome (ignorando maiúsculas)', () => {
            // "arthur" deve achar "Arthur..."
            const resultado = filtrarUsuarios(mockUsers, 'arthur');
            expect(resultado).toHaveLength(1);
            expect(resultado[0].name).toBe('Arthur Gabriel Peruchi');
        });

        it('deve encontrar usuário ignorando acentos', () => {
            // "joao" deve achar "João"
            const resultado = filtrarUsuarios(mockUsers, 'joao');
            expect(resultado).toHaveLength(1);
            expect(resultado[0].name).toBe('João da Silva');
        });

        it('deve encontrar usuário com busca composta (Nome + Sobrenome)', () => {
            // A ordem não importa na sua lógica, mas todas as palavras devem existir
            const resultado = filtrarUsuarios(mockUsers, 'Peruchi Arthur');
            expect(resultado).toHaveLength(1);
            expect(resultado[0].name).toBe('Arthur Gabriel Peruchi');
        });

        it('NÃO deve encontrar se uma palavra da busca não existir no nome', () => {
            // Arthur existe, mas Xavier não.
            const resultado = filtrarUsuarios(mockUsers, 'Arthur Xavier');
            expect(resultado).toHaveLength(0);
        });

        // --- Testes de Busca por RA ---
        it('deve encontrar usuário pelo início do RA', () => {
            // RA do Arthur é '2023001'. Buscando '2023' deve achar.
            const resultado = filtrarUsuarios(mockUsers, '2023');
            expect(resultado).toHaveLength(1);
            expect(resultado[0].name).toBe('Arthur Gabriel Peruchi');
        });

        it('deve encontrar usuário quando tem múltiplos RAs', () => {
            // Ana tem RAs 'A123' e 'B456'. Buscando 'b45' deve achar.
            const resultado = filtrarUsuarios(mockUsers, 'b45');
            expect(resultado).toHaveLength(1);
            expect(resultado[0].name).toBe('Ana Souza');
        });

        it('não deve quebrar se o usuário não tiver RA', () => {
            // Maria não tem RA, buscando pelo nome dela deve funcionar normal
            const resultado = filtrarUsuarios(mockUsers, 'Maria');
            expect(resultado).toHaveLength(1);
            expect(resultado[0].name).toBe('Maria Oliveira');
        });

        // Testes de Resiliência
        it('deve lidar com espaços extras na busca', () => {
            const resultado = filtrarUsuarios(mockUsers, '  silva  ');
            expect(resultado).toHaveLength(1);
            expect(resultado[0].name).toBe('João da Silva');
        });
    });
});