// Ghép thư viện Excel vào file HTML để chạy độc lập (không cần mạng): node build.js
const fs=require('fs'),p=require('path');
const t=fs.readFileSync(p.join(__dirname,'src/app.template.html'),'utf8');
const x=fs.readFileSync(p.join(__dirname,'src/xlsx.mini.min.js'),'utf8').replace(/<\/script/gi,'<\\/script');
fs.writeFileSync(p.join(__dirname,'index.html'),t.replace('/*XLSX*/',()=>x));
console.log('OK');
