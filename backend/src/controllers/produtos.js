const crud=require('./crud');
const {produto}=require('../validation');
module.exports=db=>crud(db,'produtos',produto,'codigo_barras','Produto com este código de barras já está cadastrado!','Produto cadastrado com sucesso!');
