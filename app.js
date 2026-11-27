const $=s=>document.querySelector(s),keyToday=()=>{let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`},read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},fmt=n=>Math.round(n).toLocaleString('pt-BR');
let entries=read('hd_entries',[]),goal=Number(read('hd_goal',2000))||2000,reminder=read('hd_reminder',{enabled:false,start:'08:00',end:'20:00',interval:60}),period='week',toastTimer;
function total(day){return entries.filter(e=>e.date===day).reduce((s,e)=>s+e.amount,0)}function save(){localStorage.setItem('hd_entries',JSON.stringify(entries));markLocalChange()}function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2200)}
function add(n){if(!Number.isFinite(n)||n<1||n>5000)return;entries.push({id:Date.now()+Math.random(),date:keyToday(),time:new Date().toISOString(),amount:n});save();render();toast(`${fmt(n)} ml adicionados! 💧`)}
function home(){let sum=total(keyToday()),pct=Math.min(100,Math.round(sum/goal*100)),left=Math.max(0,goal-sum);$('#goalText').textContent=fmt(goal)+' ml';$('#consumed').textContent=fmt(sum);$('#percent').textContent=pct+'%';$('#ringValue').style.strokeDashoffset=571.77-571.77*pct/100;$('#remaining').textContent=left?`💧 Faltam ${fmt(left)} ml`:'Meta diária alcançada!';$('#status').textContent=pct>=100?'Parabéns! 🎉':pct>=50?'Você está no caminho!':'Vamos começar!';let list=entries.filter(e=>e.date===keyToday()).sort((a,b)=>new Date(b.time)-new Date(a.time));$('#count').textContent=`${list.length} ${list.length===1?'registro':'registros'}`;$('#entries').innerHTML=list.length?list.map(e=>`<div class="entry"><div class="entryicon">💧</div><div class="entryinfo"><b>Água</b><small>${new Date(e.time).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</small></div><span class="entryamount">+${fmt(e.amount)} ml</span><button class="remove" data-remove="${e.id}">×</button></div>`).join(''):'<div class="empty">Ainda não há registros. Adicione seu primeiro copo! 💧</div>'}
function chart(){let c=$('#chart'),w=c.getBoundingClientRect().width||300,dpr=devicePixelRatio||1;c.width=w*dpr;c.height=230*dpr;let x=c.getContext('2d');x.scale(dpr,dpr);let days=[];if(period==='week'){for(let i=6;i>=0;i--){let d=new Date();d.setDate(d.getDate()-i);days.push(d)}}else{let d=new Date();for(let i=1;i<=d.getDate();i++)days.push(new Date(d.getFullYear(),d.getMonth(),i))}let k=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,vals=days.map(d=>total(k(d))),max=Math.ceil(Math.max(goal,...vals,500)/500)*500,left=37,right=8,top=15,bottom=34,cw=w-left-right,ch=230-top-bottom;x.font='10px Arial';x.textAlign='right';x.textBaseline='middle';x.fillStyle='#91a0b2';for(let i=0;i<=4;i++){let v=max*i/4,y=top+ch-ch*i/4;x.strokeStyle='#edf1f6';x.beginPath();x.moveTo(left,y);x.lineTo(w-right,y);x.stroke();x.fillText(fmt(v),left-6,y)}let gy=top+ch-goal/max*ch;x.setLineDash([4,4]);x.strokeStyle='#f0a94a';x.beginPath();x.moveTo(left,gy);x.lineTo(w-right,gy);x.stroke();x.setLineDash([]);let slot=cw/days.length,bw=Math.max(4,Math.min(25,slot*.56));vals.forEach((v,i)=>{let bx=left+i*slot+(slot-bw)/2,bh=v/max*ch,by=top+ch-bh;x.fillStyle=v>=goal?'#19a7c8':'#328be0';x.beginPath();x.roundRect(bx,by,bw,Math.max(2,bh),4);x.fill();if(period==='week'||days.length<16){x.fillStyle='#8291a4';x.textAlign='center';x.textBaseline='top';x.fillText(period==='week'?['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][days[i].getDay()]:days[i].getDate(),bx+bw/2,top+ch+8)}});$('#chartTitle').textContent=period==='week'?'Últimos 7 dias':'Este mês';$('#average').textContent=fmt(vals.reduce((a,b)=>a+b,0)/vals.length)+' ml';$('#best').textContent=fmt(Math.max(0,...vals))+' ml';let hits=vals.filter(v=>v>=goal).length;$('#hit').textContent=`${hits} ${hits===1?'dia':'dias'}`}
function settings(){ $('#goalInput').value=goal;$('#reminderToggle').checked=reminder.enabled;$('#start').value=reminder.start;$('#end').value=reminder.end;$('#interval').value=reminder.interval;$('#reminderFields').classList.toggle('visible',reminder.enabled)}function render(){home();chart();settings()}
function go(name){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active',s.id===name));document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.go===name));if(name==='history')chart();scrollTo({top:0,behavior:'smooth'})}
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>add(Number(b.dataset.add)));$('#other').onclick=()=>{$('#customAmount').value='';$('#modal').showModal()};$('#close').onclick=()=>$('#modal').close();$('#customForm').onsubmit=e=>{e.preventDefault();let n=Number($('#customAmount').value);if(n>0&&n<=5000){$('#modal').close();add(n)}else toast('Informe um valor entre 1 e 5.000 ml.')};$('#entries').onclick=e=>{let b=e.target.closest('[data-remove]');if(!b)return;entries=entries.filter(v=>String(v.id)!==b.dataset.remove);save();render();toast('Registro removido.')};document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>go(b.dataset.go));$('#settingsShortcut').onclick=()=>go('settings');document.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>{period=b.dataset.period;document.querySelectorAll('[data-period]').forEach(t=>t.classList.toggle('chosen',t===b));chart()});$('#saveGoal').onclick=()=>{let n=Number($('#goalInput').value);if(n<250||n>10000||!Number.isFinite(n)){toast('Escolha uma meta entre 250 e 10.000 ml.');return}goal=n;localStorage.setItem('hd_goal',JSON.stringify(goal));markLocalChange();render();toast('Meta atualizada!')};
$('#reminderToggle').onchange=async e=>{if(e.target.checked){if(!('Notification'in window)){e.target.checked=false;toast('Notificações indisponíveis neste navegador.');return}let p=await Notification.requestPermission();if(p!=='granted'){e.target.checked=false;toast('Permita notificações no navegador.');return}}reminder.enabled=e.target.checked;localStorage.setItem('hd_reminder',JSON.stringify(reminder));settings();scheduleReminder()};$('#saveReminder').onclick=()=>{reminder={enabled:$('#reminderToggle').checked,start:$('#start').value,end:$('#end').value,interval:Number($('#interval').value)};localStorage.setItem('hd_reminder',JSON.stringify(reminder));scheduleReminder();toast('Lembretes salvos.')};function scheduleReminder(){clearTimeout(window.hdTimer);if(!reminder.enabled||!('Notification'in window)||Notification.permission!=='granted')return;let now=new Date(),[sh,sm]=reminder.start.split(':').map(Number),[eh,em]=reminder.end.split(':').map(Number),start=new Date(),end=new Date();start.setHours(sh,sm,0,0);end.setHours(eh,em,0,0);let next;if(now<start)next=start;else if(now>=end){next=new Date(start);next.setDate(next.getDate()+1)}else next=new Date(now.getTime()+reminder.interval*60000);window.hdTimer=setTimeout(()=>{if(reminder.enabled)new Notification('Hidro Diário 💧',{body:'Que tal fazer uma pausa para beber água?' });scheduleReminder()},Math.max(1000,Math.min(next-now,2147480000)))}
$('#export').onclick=()=>{let blob=new Blob([JSON.stringify({goal,entries,reminder},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='hidro-diario-dados.json';a.click();URL.revokeObjectURL(a.href);toast('Dados exportados.')};$('#clear').onclick=()=>{if(confirm('Apagar todos os registros? Esta ação não pode ser desfeita.')){entries=[];save();render();toast('Registros apagados.')}};let now=new Date();$('#date').textContent=now.toLocaleDateString('pt-BR',{day:'2-digit',month:'short'});$('#weekday').textContent=now.toLocaleDateString('pt-BR',{weekday:'long'}).toUpperCase();render();scheduleReminder();addEventListener('resize',()=>{if($('#history').classList.contains('active'))chart()});if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));


// --- AUTENTICAÇÃO GOOGLE E SINCRONIZAÇÃO COM GOOGLE DRIVE ---
const GOOGLE_CLIENT_ID = '1034875664115-eifeujnk0l8iut9pvamb3hkanguvtkau.apps.googleusercontent.com';
const EMAIL_AUTORIZADO = 'viniciusmf89@gmail.com';
const URL_APPS_SCRIPT = 'https://script.google.com/macros/s/AKfycbzT7wzAglzhNq49kpOX5o5jNeKyUcG35nVfVkCIpZ1LToEi39xKM27PnUpM6FC4W62k/exec';
const TOKEN_STORAGE_KEY = 'hd_google_id_token';
let idTokenGoogle = localStorage.getItem(TOKEN_STORAGE_KEY) || null;
let syncListenersRegistered = false;
let syncUpdatedAt = Number(read('hd_sync_updated_at', 0)) || 0;
let syncTimer = null, syncBusy = false, lastSyncAttempt = 0;

// Remove a configuração antiga, que guardava URL e chave no navegador.
localStorage.removeItem('hd_sync_config');

function syncUi(status, kind = '') {
  const el = $('#syncStatus'), dot = $('#syncDot');
  if (el) el.textContent = status;
  if (dot) dot.className = 'sync-dot ' + kind;
}

function mostrarLogin(mensagem) {
  const login = $('#loginScreen');
  const app = document.querySelector('.app');
  if (app) app.style.display = 'none';
  if (login) login.style.display = 'flex';
  const msg = $('#loginMessage');
  if (msg && mensagem) msg.textContent = mensagem;
}

function liberarAplicativo() {
  const login = $('#loginScreen');
  const app = document.querySelector('.app');
  if (login) login.style.display = 'none';
  if (app) app.style.display = '';
  syncUi('Conectado como ' + EMAIL_AUTORIZADO, 'ok');
}

function jsonpRead(token) {
  return new Promise((resolve, reject) => {
    if (!token) return reject(new Error('Faça login com sua conta Google.'));
    const cb = 'hdDriveCallback_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
    const script = document.createElement('script');
    const timer = setTimeout(() => { cleanup(); reject(new Error('Tempo esgotado ao consultar o Google Drive.')); }, 20000);
    function cleanup() { clearTimeout(timer); delete window[cb]; script.remove(); }
    window[cb] = data => { cleanup(); resolve(data); };
    script.onerror = () => { cleanup(); reject(new Error('Não foi possível consultar o Apps Script. Confira a implantação.')); };
    script.src = URL_APPS_SCRIPT + '?action=read&idToken=' + encodeURIComponent(token) + '&callback=' + cb + '&_=' + Date.now();
    document.body.appendChild(script);
  });
}

function marcarSessaoExpirada() {
  idTokenGoogle = null;
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  mostrarLogin('Sua sessão expirou. Entre novamente com a conta autorizada.');
  if (window.google && google.accounts && google.accounts.id) {
    google.accounts.id.disableAutoSelect();
    iniciarLoginGoogle();
  }
}

function registrarEventosSincronizacao() {
  if (syncListenersRegistered) return;
  syncListenersRegistered = true;
  addEventListener('pageshow', () => syncWithDrive(false));
  addEventListener('focus', () => syncWithDrive(false));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncWithDrive(false);
  });
  addEventListener('online', () => syncWithDrive(false, true));
}

async function syncWithDrive(showMessage = true, force = false) {
  if (syncBusy || !idTokenGoogle) return;
  if (!force && Date.now() - lastSyncAttempt < 8000) return;
  lastSyncAttempt = Date.now();
  syncBusy = true;
  syncUi('Sincronizando com o Google Drive...', 'busy');
  try {
    const remote = await jsonpRead(idTokenGoogle);
    if (!remote || remote.ok !== true) {
      const error = remote && remote.error ? remote.error : 'Resposta inválida do Drive.';
      if (/não autorizado|inválid|expirad|token/i.test(error)) marcarSessaoExpirada();
      throw new Error(error);
    }

    const remoteTime = Number(remote.updatedAt) || 0;
    const pendingValue = localStorage.getItem('hd_sync_pending');
    const localPending = pendingValue === 'true' || (pendingValue === null && syncUpdatedAt > remoteTime);

    if (remote.data && (!localPending || remoteTime >= syncUpdatedAt)) {
      entries = Array.isArray(remote.data.entries) ? remote.data.entries : [];
      goal = Number(remote.data.goal) || 2000;
      localStorage.setItem('hd_entries', JSON.stringify(entries));
      localStorage.setItem('hd_goal', JSON.stringify(goal));
      syncUpdatedAt = remoteTime;
      localStorage.setItem('hd_sync_updated_at', JSON.stringify(syncUpdatedAt));
      localStorage.setItem('hd_sync_pending', 'false');
      render();
      syncUi('Histórico atualizado pelo Google Drive', 'ok');
      if (showMessage) toast('Histórico atualizado pelo Google Drive.');
    } else {
      const payload = { goal, entries, updatedAt: Math.max(syncUpdatedAt, Date.now()) };
      // Apps Script recebe o token no corpo; no-cors é necessário para a resposta
      // opaca do Web App. A gravação é confirmada pela leitura JSONP seguinte.
      try {
    console.log('Enviando dados para o Apps Script...');

    const resposta = await fetch(URL_APPS_SCRIPT, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
            'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
            idToken: idTokenGoogle,
            data: payload
        })
    });

    console.log('POST enviado. Tipo de resposta:', resposta.type);
    console.log('POST concluído:', resposta.status);

} catch (erro) {
    console.error('ERRO REAL NO POST:', erro);
    throw erro;
}
      let check = null;
      let confirmada = false;
      let ultimoErro = null;
      for (let tentativa = 0; tentativa < 6; tentativa++) {
        await new Promise(resolve => setTimeout(resolve, tentativa === 0 ? 1200 : 1000));
        try {
          check = await jsonpRead(idTokenGoogle);
          if (check && check.ok === true && Number(check.updatedAt) >= payload.updatedAt) {
            confirmada = true;
            break;
          }
          if (check && check.ok === false) {
            ultimoErro = check.error || 'O Apps Script recusou a gravação.';
            if (/não autorizado|inválid|expirad|token/i.test(ultimoErro)) {
              marcarSessaoExpirada();
              throw new Error(ultimoErro);
            }
          }
        } catch (erroConsulta) {
          ultimoErro = erroConsulta.message || String(erroConsulta);
          if (/não autorizado|inválid|expirad|token/i.test(ultimoErro)) throw erroConsulta;
        }
      }
      if (!confirmada) {
        throw new Error(ultimoErro || 'A gravação foi enviada, mas não conseguimos confirmá-la no Google Drive. Verifique sua conexão e tente novamente.');
      }
      syncUpdatedAt = Number(check.updatedAt) || payload.updatedAt;
      localStorage.setItem('hd_sync_updated_at', JSON.stringify(syncUpdatedAt));
      localStorage.setItem('hd_sync_pending', 'false');
      syncUi('Sincronizado com o Google Drive', 'ok');
      if (showMessage) toast('Dados enviados ao Google Drive!');
    }
  } catch (err) {
    syncUi('Falha na sincronização: ' + err.message, 'error');
    if (showMessage) toast('Falha na sincronização. ' + err.message);
  } finally {
    syncBusy = false;
  }
}

function markLocalChange() {
  syncUpdatedAt = Date.now();
  localStorage.setItem('hd_sync_updated_at', JSON.stringify(syncUpdatedAt));
  localStorage.setItem('hd_sync_pending', 'true');
  if (idTokenGoogle) {
    syncUi('Alterações aguardando sincronização', 'busy');
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => syncWithDrive(false), 1200);
  }
}

async function receberCredencialGoogle(response) {
  const mensagem = $('#loginMessage');
  if (!response || !response.credential) {
    if (mensagem) mensagem.textContent = 'Não foi possível obter a credencial Google. Tente novamente.';
    return;
  }
  if (mensagem) mensagem.textContent = 'Verificando sua conta Google...';
  try {
    // O servidor valida assinatura/expiração/audiência do token e o e-mail permitido.
    const verificacao = await jsonpRead(response.credential);
    if (!verificacao || verificacao.ok !== true) {
      throw new Error(verificacao && verificacao.error ? verificacao.error : 'Acesso não autorizado.');
    }
    idTokenGoogle = response.credential;
    localStorage.setItem(TOKEN_STORAGE_KEY, idTokenGoogle);
    liberarAplicativo();
    registrarEventosSincronizacao();
    await syncWithDrive(false, true);
  } catch (err) {
    idTokenGoogle = null;
    mostrarLogin(err.message || 'Acesso não autorizado. Utilize a conta permitida.');
  }
}

function iniciarLoginGoogle() {
  if (!window.google || !google.accounts || !google.accounts.id) {
    mostrarLogin('O serviço de login Google não carregou. Atualize a página e tente novamente.');
    return;
  }
  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: receberCredencialGoogle,
    auto_select: false,
    cancel_on_tap_outside: false
  });
  const alvo = $('#googleSignInButton');
  if (alvo) {
    alvo.innerHTML = '';
    google.accounts.id.renderButton(alvo, {
      type: 'standard', theme: 'outline', size: 'large',
      text: 'signin_with', shape: 'rectangular', logo_alignment: 'left', width: 280
    });
  }
  google.accounts.id.prompt();
}

// Reutiliza a credencial salva após atualizar a página, mas sempre
// consulta o Apps Script para confirmar que ela continua válida e autorizada.
async function inicializarAutenticacao() {
  if (idTokenGoogle) {
    const msg = $('#loginMessage');
    if (msg) msg.textContent = 'Restaurando sua sessão Google...';
    try {
      const verificacao = await jsonpRead(idTokenGoogle);
      if (!verificacao || verificacao.ok !== true) {
        throw new Error(verificacao && verificacao.error ? verificacao.error : 'Sessão Google inválida.');
      }
      liberarAplicativo();
      registrarEventosSincronizacao();
      await syncWithDrive(false, true);
      return;
    } catch (erro) {
      idTokenGoogle = null;
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }
  mostrarLogin('Entre com a conta Google autorizada para continuar.');
  iniciarLoginGoogle();
}
inicializarAutenticacao();
