import test from 'node:test'
import assert from 'node:assert/strict'
import { validarFornecedor, validarProduto } from '../src/validacao.js'

test('produto exige nome, descrição e categoria', () => {
  const { erros } = validarProduto({ nome: '', descricao: '', categoria: '', quantidade: '1', preco: '2' })
  assert.equal(erros.nome, 'Campo obrigatório')
  assert.equal(erros.descricao, 'Campo obrigatório')
  assert.equal(erros.categoria, 'Campo obrigatório')
})

test('produto aceita cadastro válido', () => {
  const { dados, erros } = validarProduto({
    nome: 'Caderno',
    descricao: 'Caderno capa dura',
    categoria: 'Papelaria',
    codigo_barras: '7890000000100',
    quantidade: '4',
    preco: '12,5',
    validade: '2027-01-31',
    imagem: '',
  })
  assert.deepEqual(erros, {})
  assert.equal(dados.quantidade, 4)
  assert.equal(dados.preco, 12.5)
})

test('fornecedor rejeita CNPJ e e-mail inválidos', () => {
  const { erros } = validarFornecedor({
    nome: 'Fornecedor',
    cnpj: '123',
    endereco: 'Rua A',
    telefone: '32999990000',
    email: 'invalido',
    contato: 'Ana',
  })
  assert.equal(erros.cnpj, 'Informe 14 dígitos')
  assert.equal(erros.email, 'E-mail inválido')
})
