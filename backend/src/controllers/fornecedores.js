const crud=require('./crud');
const {fornecedor}=require('../validation');
module.exports=db=>crud(db,'fornecedores',fornecedor,'cnpj','Fornecedor com esse CNPJ já está cadastrado!','Fornecedor cadastrado com sucesso!');
