# Sistema de Aluguel de Jogos de Tabuleiro — Front-end

Aplicação web para apoiar o gerenciamento de uma locadora de jogos de tabuleiro. Este repositório contém **somente o front-end**: a interface foi construída com Next.js e React e consome uma API separada para autenticação e operações com os dados.

## Visão geral

O front-end reúne telas para autenticação, consulta do acervo, aluguéis e pagamentos. A interface usa componentes React, estilos em CSS e uma peça de tabuleiro 3D renderizada com Three.js.

### Telas presentes neste repositório

| Caminho | Tela |
| --- | --- |
| `/` | Página inicial |
| `/login` | Acesso ao sistema |
| `/jogos` | Consulta do acervo |
| `/jogos/novo` | Cadastro de jogo |
| `/alugueis` | Consulta de aluguéis |
| `/alugueis/novo` | Cadastro de aluguel |
| `/alugueis/[id]/estender` | Extensão de aluguel |
| `/pagamentos` | Consulta de pagamentos |
| `/pagamentos/novo` | Cadastro de pagamento |

As opções de categorias, usuários e avaliações também aparecem na navegação, mas suas telas não estão implementadas neste repositório no momento.

### Divisão do trabalho

- **Gabriel:** módulos de aluguéis e pagamentos.
- **Lindsy e Gustavo:** demais módulos do sistema. A divisão entre os dois pode ser combinada pela equipe.

## O backend é necessário?

**Para usar o sistema com dados e autenticação, sim.** O backend não está incluído neste repositório e precisa estar disponível para o front-end consultar e enviar informações.

Por padrão, as chamadas da aplicação esperam a API em **`http://localhost:3000`**. O servidor do front-end usa a porta **3001**. Portanto, no desenvolvimento local, os dois serviços precisam estar rodando ao mesmo tempo:

| Serviço | Endereço padrão |
| --- | --- |
| Backend (API) | `http://localhost:3000` |
| Front-end | `http://localhost:3001` |

É possível iniciar o front-end sem a API, mas as telas que fazem requisições não terão acesso aos dados e algumas ações, como autenticar, cadastrar ou consultar informações, não funcionarão.

O endereço do repositório do backend e as instruções para configurar banco de dados ou dados de teste não estão neste projeto. Peça à equipe o link correto e siga o README do próprio backend; não suponha que o backend esteja dentro desta pasta.

## Requisitos

Instale no computador:

- **Git**
- **Node.js 20.9.0 ou superior** (o npm é instalado junto com o Node.js)
- Um navegador atualizado
- O backend do projeto, caso vá testar as funcionalidades integradas

Confira as instalações em um terminal:

```bash
git --version
node --version
npm --version
```

O comando `node --version` deve mostrar `v20.9.0` ou uma versão mais recente.

## Preparar o front-end

### 1. Baixar o repositório

No terminal, clone o projeto e entre na pasta criada:

```bash
git clone https://github.com/gabnopedie/APIWeb_UFCI-RJ-FrontEnd.git
cd APIWeb_UFCI-RJ-FrontEnd
```

Se a pasta já existir no computador, entre nela e atualize a cópia local:

```bash
cd APIWeb_UFCI-RJ-FrontEnd
git pull
```

### 2. Instalar as dependências

Na pasta do projeto, execute:

```bash
npm ci
```

Esse comando instala as versões registradas no `package-lock.json`. É necessário repetir a instalação quando as dependências do projeto forem alteradas.

### 3. Iniciar o backend

Em **outro terminal**, clone o repositório do backend indicado pela equipe e siga as instruções do README dele. Inicie a API na porta `3000` e deixe o processo rodando enquanto usar as funções integradas do front-end.

O comando para iniciar o backend, a configuração do banco de dados e as credenciais de teste dependem daquele repositório; consulte as instruções correspondentes.

### 4. Iniciar o front-end

Volte ao terminal do front-end e execute:

```bash
npm run dev
```

Quando o Next.js indicar que o servidor está pronto, abra **http://localhost:3001** no navegador. Mantenha esse terminal aberto durante o uso; para encerrar o servidor, pressione `Ctrl+C`.

### 5. Confirmar que está tudo conectado

1. Verifique se o terminal do backend informa que a API está em execução na porta `3000`.
2. Verifique se o terminal do front-end informa que o servidor de desenvolvimento está pronto na porta `3001`.
3. Abra `http://localhost:3001`.
4. Para testar o login e as operações com dados, use uma conta de teste fornecida pela equipe ou configurada no backend.

Cada integrante que for executar o sistema localmente precisa ter o front-end instalado. Se cada pessoa for usar sua própria API local, também precisará obter e iniciar o backend e configurar os requisitos descritos por ele.

## Comandos disponíveis

| Comando | Uso |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento na porta `3001`. |
| `npm run build` | Gera a versão de produção do front-end. |
| `npm run start` | Inicia a versão de produção; execute `npm run build` antes. |

Para validar a compilação, com as dependências instaladas, execute:

```bash
npm run build
```

O `package.json` deste projeto não define comandos de teste ou lint.

## Organização do código

```text
src/
├── app/          # Páginas e rotas da aplicação
├── components/   # Componentes reutilizados pelas páginas
├── constants/    # Constantes e opções compartilhadas
├── contexts/     # Estado compartilhado, incluindo autenticação
├── data/         # Conversão de dados de aluguéis e pagamentos
├── hooks/        # Hooks reutilizáveis para chamadas à API
├── layouts/      # Estrutura compartilhada das páginas
├── lib/          # Configuração do cliente HTTP
└── services/     # Chamadas da API para aluguéis e pagamentos
```

Os arquivos de páginas ficam em `src/app/`, seguindo o App Router do Next.js. Os arquivos estáticos, incluindo o modelo 3D, ficam em `public/`.

## API e configuração local

O endereço padrão usado pela aplicação é `http://localhost:3000`. Algumas chamadas usam esse endereço diretamente e outras usam o mesmo valor como padrão, com suporte a `NEXT_PUBLIC_API_URL`. **Alterar somente essa variável pode não redirecionar todas as chamadas.** Se o backend estiver em outro endereço ou porta, alinhe a configuração com a equipe antes de testar.

Se a API estiver rodando, mas as requisições do navegador forem bloqueadas, confirme também que o backend permite requisições vindas da origem local do front-end (`http://localhost:3001`).

## Problemas comuns

- **`npm` ou `node` não é reconhecido:** instale o Node.js (20.9.0 ou superior), feche e reabra o terminal e confira as versões com `node --version` e `npm --version`.
- **Erro durante `npm ci`:** confirme que está na pasta do front-end e que a conexão com a internet está funcionando.
- **A página não abre em `localhost:3001`:** veja se `npm run dev` continua ativo e se o terminal mostrou algum erro ou indicou outra porta.
- **Falha ao carregar dados, fazer login ou salvar alterações:** confirme que o backend está ativo e acessível em `http://localhost:3000`; consulte o terminal do backend para verificar erros.
- **A porta já está em uso:** encerre o processo que está usando a porta ou combine com a equipe como ajustar as portas e os endereços da API.
- **Erro de acesso ou usuário não encontrado:** confirme com a equipe quais credenciais de teste estão disponíveis e se o backend está configurado com os dados necessários.

## Cuidados com arquivos locais

Dependências instaladas, arquivos de build e arquivos `.env` são locais e não devem ser incluídos em commits. Não compartilhe tokens, senhas ou outras credenciais em arquivos do repositório.
