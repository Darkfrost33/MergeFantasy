const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/^\uFEFF/,'');
const js=['art','shops','items','valley','rules','theatre','stage','play'].map(f=>read(f+'.js')).join('\n;\n');
new Function(js);
const html=read('index.html').replace('/* SCRIPT */',()=>js).replace('/* STYLE */',()=>read('style.css'));
const out=path.join(__dirname,'../../outputs');
const file=path.join(fs.existsSync(out)?out:__dirname,'Starvale-Orders.html');
fs.writeFileSync(file,html);console.log(file,Buffer.byteLength(html));
// GitHub Pages 发布用的同一份网页
const site=path.join(__dirname,'docs');fs.mkdirSync(site,{recursive:true});
fs.writeFileSync(path.join(site,'index.html'),html);fs.writeFileSync(path.join(site,'.nojekyll'),'');
