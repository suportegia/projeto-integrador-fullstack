const {ApiError}=require('../validation');
function crud(db,table,validate,unique,duplicate,message) {
  const get=id=>{const row=db.prepare('SELECT * FROM '+table+' WHERE id=?').get(id);if(!row)throw new ApiError(404,'Registro não encontrado');return row};
  const save=(body,id)=>{
    const v=validate(body),keys=Object.keys(v),values=Object.values(v);
    const found=v[unique]&&db.prepare('SELECT id FROM '+table+' WHERE '+unique+'=?').get(v[unique]);
    if(found&&found.id!==id)throw new ApiError(409,duplicate,{[unique]:duplicate});
    if(id===undefined){
      const result=db.prepare('INSERT INTO '+table+'('+keys.join(',')+') VALUES('+keys.map(()=>'?').join(',')+')').run(...values);
      return {mensagem:message,registro:get(Number(result.lastInsertRowid))};
    }
    get(id);
    db.prepare('UPDATE '+table+' SET '+keys.map(k=>k+'=?').join(',')+' WHERE id=?').run(...values,id);
    return {mensagem:'Registro atualizado com sucesso!',registro:get(id)};
  };
  return {list:()=>db.prepare('SELECT * FROM '+table+' ORDER BY id').all(),get,
    create:b=>save(b),update:(id,b)=>save(b,id),remove:id=>{get(id);db.prepare('DELETE FROM '+table+' WHERE id=?').run(id);return {mensagem:'Registro excluído com sucesso!'}}};
}
module.exports=crud;
