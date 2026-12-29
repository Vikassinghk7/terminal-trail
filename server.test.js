const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('./server');
const fs = require('node:fs');
const vm = require('node:vm');
test('server serves the app, assets, health, and missing routes', async t => {
  const server = createServer(); await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve)); t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base = 'http://127.0.0.1:'+server.address().port;
  const page = await fetch(base); assert.equal(page.status,200); assert.match(await page.text(),/Terminal Trail/);
  const css = await fetch(base+'/style.css'); assert.match(css.headers.get('content-type'),/text\/css/);
  assert.equal((await (await fetch(base+'/api/health')).json()).status,'ok');
  assert.equal((await fetch(base+'/missing')).status,404);
  assert.equal((await fetch(base+'/%2e%2e%2fpackage.json')).status,403);
});
test('all lessons, path navigation, errors, history, and reset',()=>{
  const nodes=new Map(); const node=()=>({children:[],value:'',style:{},append(...children){this.children.push(...children);},replaceChildren(){this.children=[];},setAttribute(){},focus(){}});
  const storage=new Map(); const context=vm.createContext({document:{getElementById(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);},createElement:node},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},confirm:()=>true});
  vm.runInContext(fs.readFileSync(__dirname+'/public/app.js','utf8'),context);
  const exec=source=>vm.runInContext(source,context);
  for (let i=0;i<6;i++) {exec('active='+i);exec('run(lessons[active].command)');}
  assert.equal(exec('done.size'),6);assert.equal(nodes.get('progress-label').textContent,'6 of 6 complete');
  exec('run("cd ~");run("cd notes");run("cat ideas.txt")'); assert.match(nodes.get('terminal-output').children.at(-1).textContent,/tiny website/);
  exec('run("cd ../projects/my-first-site")');assert.equal(exec('cwd'),'/home/explorer/projects/my-first-site');
  exec('run("cd missing")');assert.equal(exec('cwd'),'/home/explorer/projects/my-first-site');assert.equal(nodes.get('terminal-output').children.at(-1).className,'output-line error');
  exec('run("echo <script>alert(1)</script>")');assert.equal(nodes.get('terminal-output').children.at(-1).textContent,'<script>alert(1)</script>');
  exec('run("mkdir nested/child")');assert.match(nodes.get('terminal-output').children.at(-1).textContent,/parent folder/);
  nodes.get('command-input').onkeydown({key:'ArrowUp',preventDefault(){},target:nodes.get('command-input')});assert.equal(nodes.get('command-input').value,'mkdir nested/child');
  nodes.get('reset-progress').onclick();assert.equal(exec('done.size'),0);assert.equal(exec('cwd'),'/home/explorer');
});
