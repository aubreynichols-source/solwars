const http=require('http'),crypto=require('crypto');const B='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const b58=buf=>{let n=BigInt('0x'+buf.toString('hex')),s='';while(n>0n){s=B[Number(n%58n)]+s;n/=58n}return s};const txs=new Map();
http.createServer((q,r)=>{let d='';q.on('data',c=>d+=c);q.on('end',()=>{r.setHeader('access-control-allow-origin','*');r.setHeader('access-control-allow-headers','*');if(q.method==='OPTIONS'){r.end();return}
 let j={};try{j=JSON.parse(d||'{}')}catch(_){}
 if(q.url==='/_tx'){const sig=b58(crypto.randomBytes(64));txs.set(sig,{at:Date.now(),slot:5,meta:{err:null,innerInstructions:[]},transaction:{message:{instructions:[{program:'system',parsed:{type:'transfer',info:{source:j.from,destination:j.to,lamports:Number(j.lamports)}}}]}}});r.end(JSON.stringify({sig}));return}
 let result=null;if(j.method==='getLatestBlockhash')result={value:{blockhash:b58(crypto.randomBytes(32)),lastValidBlockHeight:1000}};
 else if(j.method==='getBalance')result={value:2500000000};
 else if(j.method==='getTransaction'){const t=txs.get(j.params[0]);result=t&&Date.now()-t.at>2500?t:null} // "final" 2.5s after sending
 r.setHeader('content-type','application/json');r.end(JSON.stringify({jsonrpc:'2.0',id:1,result}))})}).listen(3120);
