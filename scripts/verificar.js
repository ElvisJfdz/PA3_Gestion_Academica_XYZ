const assert = require('node:assert/strict');
const base = process.env.API_URL || 'http://localhost:3000';
const ejemplos = {
  estudiantes: {codigo:'QA'+Date.now(),nombres:'Ana',apellidos:'Torres',correo:`qa${Date.now()}@example.com`,carrera:'Sistemas'},
  cursos: {codigo:'QA'+Date.now(),nombre:'Redes',creditos:3,docente:'Docente de prueba'}
};
async function peticion(method,path,datos,status) {
  const r=await fetch(base+path,{method,headers:{'content-type':'application/json'},body:datos===undefined?undefined:JSON.stringify(datos),signal:AbortSignal.timeout(5000)});
  const txt=await r.text(); assert.equal(r.status,status,`${method} ${path}: ${txt}`); return txt?JSON.parse(txt):null;
}
async function main() {
  for (const recurso of Object.keys(ejemplos)) {
    const path='/api/'+recurso; let disponible=false;
    for(let i=0;i<60;i++){try{await peticion('GET',path,undefined,200);disponible=true;break;}catch{await new Promise(r=>setTimeout(r,1000));}}
    assert.ok(disponible,`${recurso} no disponible`);
    const datos=ejemplos[recurso]; let id;
    try {
      const creado=await peticion('POST',path,datos,201); id=creado.id; assert.ok(Number.isInteger(id));
      const ruta=path+'/'+id;
      assert.equal((await peticion('GET',ruta,undefined,200)).codigo,datos.codigo);
      await peticion('POST',path,datos,409);
      const cambio=recurso==='estudiantes'?{carrera:'Software'}:{creditos:5};
      const editado=await peticion('PUT',ruta,{...datos,...cambio},200);
      for(const k of Object.keys(cambio)) assert.equal(editado[k],cambio[k]);
      assert.ok((await peticion('GET',path,undefined,200)).some(x=>x.id===id));
      await peticion('DELETE',ruta,undefined,204); id=undefined;
      await peticion('GET',ruta,undefined,404);
      console.log(recurso+': CRUD y duplicados correctos');
    } finally { if(id!==undefined) await peticion('DELETE',path+'/'+id,undefined,204).catch(()=>{}); }
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
