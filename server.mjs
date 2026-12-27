import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const assets = new Map([
  ['/', ['index.html','text/html; charset=utf-8']],
  ['/app.js', ['app.js','text/javascript; charset=utf-8']],
  ['/style.css', ['style.css','text/css; charset=utf-8']]
]);
const publicDir = fileURLToPath(new URL('./public/', import.meta.url));
const catalog = JSON.parse(await readFile(new URL('./data/catalog.json', import.meta.url),'utf8'));
const headers = {
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
  'Referrer-Policy':'no-referrer',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  'Cache-Control':'no-store'
};
function send(res, status, payload, type='application/json; charset=utf-8') {
  res.writeHead(status,{...headers,'Content-Type':type});
  res.end(type.startsWith('application/json') ? JSON.stringify(payload) : payload);
}
const normalize = s => String(s ?? '').trim().toLocaleLowerCase('ru');
export function createApp() {
  return createServer(async (req,res)=>{
    try {
      const url=new URL(req.url,'http://localhost');
      if(req.method !== 'GET') return send(res,405,{error:'Method not allowed'});
      const path=url.pathname;
      if(path==='/api/health') return send(res,200,{status:'ok',mode:'demo'});
      if(path==='/api/catalog') {
        const q=normalize(url.searchParams.get('q')).slice(0,120);
        const city=normalize(url.searchParams.get('city')).slice(0,80);
        const specialty=normalize(url.searchParams.get('specialty')).slice(0,80);
        const clinics=catalog.clinics.filter(c=>!city || normalize(c.city)===city);
        const doctors=catalog.doctors.filter(d=>{
          const c=clinics.find(x=>x.id===d.clinicId);
          return c && (!specialty || normalize(d.specialty)===specialty) &&
            (!q || normalize([d.name,d.specialty,c.name,c.city,c.district].join(' ')).includes(q));
        });
        return send(res,200,{
          demo:true,
          clinics:clinics.filter(c=>!q || normalize([c.name,c.city,c.district,c.description].join(' ')).includes(q) || doctors.some(d=>d.clinicId===c.id)),
          doctors,
          cities:[...new Set(catalog.clinics.map(c=>c.city))],
          specialties:[...new Set(catalog.doctors.map(d=>d.specialty))]
        });
      }
      if(path==='/api' || path.startsWith('/api/')) return send(res,404,{error:'Not found'});
      const asset=assets.get(path);
      if(!asset) return send(res,404,{error:'Not found'});
      return send(res,200,await readFile(resolve(publicDir,asset[0])),asset[1]);
    } catch {
      if(!res.headersSent) send(res,500,{error:'Internal server error'});
      else res.end();
    }
  });
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT || 3000);
  if(!Number.isInteger(port)||port<1||port>65535) throw new Error('Invalid PORT');
  createApp().listen(port,'127.0.0.1',()=>console.log('HelpMed Demo: http://127.0.0.1:'+port));
}
