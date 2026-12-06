/* BJL: medicao com consentimento (LGPD). Tudo so carrega apos "Aceitar" (GA4, Google Ads e Pixel Meta).
   COLAR NA SEGUNDA (07/12), na linha "var CFG=" logo abaixo, so 2 valores:
   1) ads: 'AW-XXXXXXXXXX' -> o ID do Google Ads (AW- e os numeros), sem espacos.
   2) adsWhatsappLabel: '' -> o rotulo da conversao whatsapp_click (Ads > Metas > Conversoes > Detalhes da tag; e o trecho depois da barra em AW-123/ROTULO). */
(function(){
  var CFG={ga4:'G-NNKRX4HN3G',ads:'AW-XXXXXXXXXX',adsWhatsappLabel:'',pixel:'1640884103794083'};
  var KEY='bjl_consent';
  function ok(v,re){return typeof v==='string'&&re.test(v)}
  var ID={ga4:ok(CFG.ga4,/^G-[A-Z0-9]{6,}$/)&&!/^G-X+$/.test(CFG.ga4)?CFG.ga4:'',
          ads:ok(CFG.ads,/^AW-\d{6,}$/)?CFG.ads:'',
          px:ok(CFG.pixel,/^\d{10,}$/)?CFG.pixel:''};
  var ativo=!!(ID.ga4||ID.ads||ID.px);
  var dl=window.dataLayer=window.dataLayer||[];
  function gtag(){dl.push(arguments)}
  window.gtag=window.gtag||gtag;
  gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  var VALE=183*864e5; /* escolha guardada por 6 meses */
  function get(){try{var o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&Date.now()-o.t<VALE)return o.v}catch(e){}return null}
  function set(v){try{if(v)localStorage.setItem(KEY,JSON.stringify({v:v,t:Date.now()}));else localStorage.removeItem(KEY)}catch(e){}}
  var carregado=false;
  function carrega(){
    if(carregado||!ativo)return;carregado=true;
    gtag('consent','update',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});
    var gid=ID.ga4||ID.ads;
    if(gid){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+gid;document.head.appendChild(s);
      gtag('js',new Date());if(ID.ga4)gtag('config',ID.ga4);if(ID.ads)gtag('config',ID.ads)}
    if(ID.px){
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('set','autoConfig',false,ID.px);fbq('init',ID.px);fbq('track','PageView');
    }
  }
  function revoga(){
    if(window.gtag)gtag('consent','update',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    if(window.fbq)window.fbq('consent','revoke');
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href*="wa.me"]');
    if(!a||get()!=='sim'||!ativo||!carregado)return;
    var sec=a.classList.contains('zap-fixo')?'botao-fixo':((a.closest('section[id],[id]')||{}).id||'');var p={pagina:location.pathname,secao:sec};
    if(ID.ga4||ID.ads)gtag('event','whatsapp_click',p);
    if(ID.ads&&CFG.adsWhatsappLabel)gtag('event','conversion',{send_to:ID.ads+'/'+CFG.adsWhatsappLabel});
    if(ID.px&&window.fbq){fbq('trackCustom','whatsapp_click',p);fbq('track','Contact')}
  },true);

  function banner(){
    if(document.getElementById('bjl-cookies'))return;
    var st=document.createElement('style');
    st.textContent='#bjl-cookies{position:fixed;left:12px;right:12px;bottom:12px;z-index:60;max-width:560px;margin:0 auto;background:#0B1B33;color:#F5F7FA;border:1px solid #2b4270;border-radius:4px;padding:16px 18px;font:400 .92rem/1.5 Inter,system-ui,sans-serif;box-shadow:0 8px 28px rgba(6,16,31,.35)}#bjl-cookies p{margin:0 0 12px}#bjl-cookies a{color:#F5A623}#bjl-cookies .b{display:flex;gap:10px;flex-wrap:wrap}#bjl-cookies button{min-height:44px;padding:0 20px;border-radius:4px;font:800 .95rem Inter,system-ui,sans-serif;cursor:pointer;border:2px solid #F5A623;background:#F5A623;color:#0B1B33}';
    document.head.appendChild(st);
    var d=document.createElement('div');d.id='bjl-cookies';d.setAttribute('role','dialog');d.setAttribute('aria-label','Aviso de cookies');
    d.innerHTML='<p>Usamos cookies para o site funcionar e, se você aceitar, para medir visitas e melhorar nossos anúncios. Você pode recusar. Detalhes na <a href="/politica-de-privacidade/">Política de privacidade</a> e na <a href="/politica-de-cookies/">Política de cookies</a>.</p><div class="b"><button type="button" data-v="sim">Aceitar</button><button type="button" data-v="nao">Recusar</button></div>';
    d.addEventListener('click',function(e){var v=e.target.getAttribute&&e.target.getAttribute('data-v');if(!v)return;set(v);d.remove();v==='sim'?carrega():revoga()});
    document.body.appendChild(d);
  }
  window.bjlCookies=function(){set('');var d=document.getElementById('bjl-cookies');if(d)d.remove();banner()};
  document.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('a[data-prefs]');if(l&&ativo){e.preventDefault();window.bjlCookies()}});
  document.addEventListener('DOMContentLoaded',function(){
    var b=document.getElementById('bjl-cookies-btn');if(b)b.addEventListener('click',function(){if(ativo)window.bjlCookies();else b.textContent='Nenhum cookie de medição está ativo no momento'});
  });
  if(ativo){var c=get();if(c==='sim')carrega();else if(!c){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',banner);else banner()}}
})();
