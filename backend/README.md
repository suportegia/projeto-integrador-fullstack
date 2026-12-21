# Projeto Integrador Full Stack — Controle de Estoque
FACULDADE GRAN (https://faculdade.grancursosonline.com.br/)

Projeto Disciplina Projeto Integrador

Backend Node.js + SQLite, sem dependências npm externas. Uso acadêmico com dados exclusivamente fictícios.

## Execução local
Node.js 24+.
```sh
npm start
npm test
```
Servidor em http://localhost:3000. Banco SQLite criado em data/estoque.sqlite.
Para popular a demonstração no PowerShell: `$env:DEMO_SEED="1"; npm start`. No Linux: `DEMO_SEED=1 npm start`.
O seed só é aplicado quando ambas as tabelas principais estão vazias; não substitui dados existentes.

## API REST
Envie JSON com Content-Type: application/json em POST e PUT.
| Método | Rota | Operação |
|---|---|---|
| GET | /api/health | Estado do servidor |
| GET | /api/estoque/resumo | Quantidade de produtos, total em estoque e produtos sem estoque |
| GET | /api/estoque/baixo?limite=10 | Produtos com quantidade igual ou inferior ao limite |
| GET / POST | /api/produtos | Listar / criar |
| GET / PUT / DELETE | /api/produtos/:id | Consultar / atualizar / excluir |
| GET / POST | /api/fornecedores | Listar / criar |
| GET / PUT / DELETE | /api/fornecedores/:id | Consultar / atualizar / excluir |
| GET / POST | /api/associacoes | Listar / vincular |
| DELETE | /api/associacoes/:produto_id/:fornecedor_id | Desvincular |
| GET | /api/produtos/:id/fornecedores | Consultar fornecedores do produto |
| GET | /api/fornecedores/:id/produtos | Consultar produtos do fornecedor |

POST e PUT fornecedor: {"nome":"Fornecedor exemplo","cnpj":"11222333000181","endereco":"Endereço fictício","telefone":"32900000000","email":"contato@example.com","contato":"Contato exemplo"}
POST e PUT produto: {"nome":"Caneta","descricao":"Caneta azul","categoria":"Papelaria","codigo_barras":"123456789","quantidade":10,"preco":2.50}
Campos opcionais produto: validade (AAAA-MM-DD), imagem (data URI PNG/JPEG/WebP base64), preço, quantidade e código de barras.
POST associação: {"produto_id":1,"fornecedor_id":1}; usar IDs reais retornados pelo POST.
GET /api/estoque/resumo responde {"produtos_cadastrados":1,"quantidade_total":25,"produtos_sem_estoque":0}.
GET /api/estoque/baixo usa limite 10 quando o parâmetro é omitido. O limite deve ser um inteiro não negativo; valor inválido responde 400.
Respostas: 200 sucesso, 201 criado, 400 inválido, 404 não encontrado, 409 duplicidade.
A exclusão de entidade remove seus vínculos (não remove a outra entidade).

## Publicação
Veja PUBLICACAO_VPS.md. Não use registros reais, segredos ou bancos de produção: a API acadêmica não exige autenticação.
