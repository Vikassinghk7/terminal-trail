const lessons = [
  { title: 'Find your bearings', category: 'ORIENTATION', command: 'pwd', description: 'Every adventure starts somewhere. Print your working directory to find out where you are in the filesystem.', hint: 'pwd means “print working directory”.', test: (cmd) => cmd === 'pwd' },
  { title: 'Look around', category: 'EXPLORATION', command: 'ls', description: 'What’s nearby? List the files and folders in your current directory. Folders appear with a trailing slash.', hint: 'Type ls to list what is here.', test: (cmd) => cmd === 'ls' || cmd === 'ls -a' },
  { title: 'Take a new path', category: 'NAVIGATION', command: 'cd projects', description: 'Step into the projects folder. The cd command changes your working directory. Use cd .. to go back up.', hint: 'From home, run cd projects. Use cd ~ to return home first if needed.', test: (cmd, cwd) => cmd.startsWith('cd ') && cwd === '/home/explorer/projects' },
  { title: 'Make some space', category: 'CREATION', command: 'mkdir my-first-site', description: 'Create a new folder called my-first-site inside projects. A small space for something that doesn’t exist yet.', hint: 'Run cd ~/projects, then mkdir my-first-site.', test: (cmd, cwd) => cmd === 'mkdir my-first-site' && cwd === '/home/explorer/projects' },
  { title: 'Leave a little note', category: 'EXPRESSION', command: 'echo "Hello, world!"', description: 'Say hello to the command line. The echo command prints a message. Put the message in quotes to keep it together.', hint: 'Run echo "Hello, world!" exactly as shown.', test: (cmd) => /^echo\s+["']?Hello, world!["']?$/.test(cmd) },
  { title: 'Read the story', category: 'DISCOVERY', command: 'cat ~/README.md', description: 'Files hold stories, code, and ideas. Read the welcome note in your home folder with cat. The ~ shortcut means home.', hint: 'Run cat ~/README.md from any folder.', test: (cmd) => cmd === 'cat ~/README.md' || cmd === 'cat /home/explorer/README.md' }
];
const home = '/home/explorer';
const freshFs = () => ({ '/': null, '/home': null, [home]: null, [home+'/projects']: null, [home+'/notes']: null, [home+'/README.md']: 'Welcome, explorer.\nYou can find your way, make something new, and keep going.\nEvery developer started with a first command. This is yours.', [home+'/notes/ideas.txt']: 'A tiny website. A useful tool. Something that makes someone smile.' });
let fs = freshFs(), cwd = home, active = 0, done = new Set(), history = [], historyIndex = 0;
try { const saved = JSON.parse(localStorage.getItem('terminal-trail-v1')); if (saved && Array.isArray(saved.done)) { done = new Set(saved.done.filter(n => Number.isInteger(n) && n >= 0 && n < lessons.length)); active = lessons.findIndex((_,i) => !done.has(i)); if(active < 0) active = 0; } } catch {}
const $ = id => document.getElementById(id);
function displayPath() { return cwd === home ? '~' : cwd.startsWith(home+'/') ? '~'+cwd.slice(home.length) : cwd; }
function resolvePath(input='~') { const parts = (input.startsWith('~') ? home+input.slice(1) : input.startsWith('/') ? input : cwd+'/'+input).split('/'); const result=[]; for(const part of parts) { if(part === '..') result.pop(); else if(part && part!=='.') result.push(part); } return '/'+result.join('/'); }
function print(text, className='') { const line = document.createElement('div'); line.className = 'output-line '+className; line.textContent = text; $('terminal-output').append(line); $('terminal-output').scrollTop = $('terminal-output').scrollHeight; }
function render() {
  $('lessons').replaceChildren();
  lessons.forEach((lesson,i) => { const button = document.createElement('button'); button.className='mission'+(active===i?' active':'')+(done.has(i)?' done':''); button.setAttribute('aria-current', active===i?'step':'false'); button.innerHTML='<span class="num">'+(done.has(i)?'✓':String(i+1).padStart(2,'0'))+'</span><span><strong>'+lesson.title+'</strong><small>'+lesson.command.split(' ')[0]+' · '+lesson.category.toLowerCase()+'</small></span><span class="arrow">↗</span>'; button.onclick=()=>{active=i;render();}; $('lessons').append(button); });
  const lesson=lessons[active]; $('lesson-tag').textContent='STOP '+String(active+1).padStart(2,'0')+' · '+lesson.category; $('lesson-title').textContent=lesson.title; $('lesson-description').textContent=lesson.description; $('target-command').textContent=lesson.command;
  $('progress-label').textContent=done.size+' of 6 complete'; $('progress-bar').style.width=(done.size/6*100)+'%'; $('lesson-status').textContent=done.has(active)?'✓ Stop complete. Keep exploring.':'A little practice goes a long way.';
  $('next-lesson').textContent=active===5?'Back to the start ↺':'Next stop →'; $('prompt').textContent=displayPath()+' $'; $('path-label').textContent=displayPath();
}
function run(raw) {
  const cmd=raw.trim(); if(!cmd) return;
  history.push(cmd); historyIndex=history.length; print(displayPath()+' $ '+cmd,'shell-command');
  let args = cmd.match(/"[^"]*"|'[^']*'|\S+/g) || []; args=args.map(x=>/^(["']).*\1$/.test(x)?x.slice(1,-1):x); const [program,...rest]=args; let ok=true;
  const fail = message => {ok=false;print(message,'error');};
  switch(program) {
    case 'pwd': print(cwd); break;
    case 'ls': { if(rest.length && rest[0]!=='-a') {fail('Try ls or ls -a to list the current folder.');break;} const prefix=cwd==='/'?'/':cwd+'/'; const entries=Object.keys(fs).filter(p=>p.startsWith(prefix)&&p!==cwd&&!p.slice(prefix.length).includes('/')).map(p=>p.slice(prefix.length)+(fs[p]===null?'/':'')); print(entries.join('   ') || '(This folder is empty.)');break; }
    case 'cd': { const target=resolvePath(rest[0]); if(!(target in fs)) fail('cd: no such directory: '+rest[0]); else if(fs[target]!==null) fail('cd: that is a file, not a directory.'); else cwd=target; break; }
    case 'mkdir': { if(rest.length!==1) {fail('Usage: mkdir folder-name');break;} const target=resolvePath(rest[0]); const parent=target.slice(0,target.lastIndexOf('/'))||'/'; if(target in fs) fail('mkdir: that path already exists.'); else if(fs[parent]!==null) fail('mkdir: the parent folder does not exist.'); else {fs[target]=null;print('Created '+rest[0]+'/','muted-output');} break; }
    case 'echo': print(rest.join(' ')); break;
    case 'cat': { if(rest.length!==1) {fail('Usage: cat filename');break;} const target=resolvePath(rest[0]); if(!(target in fs)) fail('cat: no such file: '+rest[0]); else if(fs[target]===null) fail('cat: that is a directory. Try ls.'); else print(fs[target]); break; }
    case 'clear': $('terminal-output').replaceChildren(); break;
    case 'help': print('YOUR POCKET GUIDE\npwd     where am I?\nls      what’s here?\ncd      change folder (cd .. goes back)\nmkdir   make a folder\necho    print a message\ncat     read a file\nclear   clear this screen\nhint    get help with this stop\n\nThis is a simulated shell. It does not run commands on your computer.','muted-output'); break;
    case 'hint': print(lessons[active].hint,'muted-output');break;
    default: fail('Command not found: '+program+'. Type help for available commands.');
  }
  if(ok && !done.has(active) && lessons[active].test(cmd,cwd)) { done.add(active); try{localStorage.setItem('terminal-trail-v1',JSON.stringify({done:[...done]}));}catch{} print('✓ Nice work. '+(done.size===6?'Trail complete! All six stops explored.':'Stop '+(active+1)+' complete. Ready for your next step?'),'success'); }
  render();
}
$('terminal-form').onsubmit=e=>{e.preventDefault();const value=$('command-input').value;$('command-input').value='';run(value);};
$('command-input').onkeydown=e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();historyIndex=Math.max(0,Math.min(history.length,historyIndex+(e.key==='ArrowUp'?-1:1)));e.target.value=history[historyIndex]||'';}};
$('try-command').onclick=()=>{$('command-input').value=lessons[active].command;$('command-input').focus();};
$('next-lesson').onclick=()=>{active=(active+1)%lessons.length;render();};
$('clear-terminal').onclick=()=>{$('terminal-output').replaceChildren();$('command-input').focus();};
$('reset-progress').onclick=()=>{if(!confirm('Reset your six lesson completions and start a fresh practice session?'))return; done.clear();active=0;cwd=home;fs=freshFs();history=[];historyIndex=0;try{localStorage.removeItem('terminal-trail-v1');}catch{} $('terminal-output').replaceChildren();welcome();render();};
const guide=[['⌖','pwd','Find your current location.'],['≡','ls','See the files and folders around you.'],['↳','cd projects','Step into a different folder.'],['+','mkdir my-site','Make a space for your next idea.'],['“','echo "hello"','Put a little message into the world.'],['▤','cat README.md','Open a file. Read what’s inside.']];
guide.forEach(([symbol,command,description])=>{const card=document.createElement('article');card.className='guide-card';const icon=document.createElement('span');icon.className='symbol';icon.textContent=symbol;const body=document.createElement('div');const code=document.createElement('code');code.textContent=command;const p=document.createElement('p');p.textContent=description;body.append(code,p);card.append(icon,body);$('guide-grid').append(card);});
function welcome(){print('Welcome to Terminal Trail.','success');print('A little space to learn, experiment, and find your way.\nType your first command below, or try help.','muted-output');}
welcome();render();
