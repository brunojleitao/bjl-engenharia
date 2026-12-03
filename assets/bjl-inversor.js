/* Inversor explodido: alterna montado/explodido (PNG) e carrega o 3D so no clique. */
(function(){
  var st=document.querySelector('.inv-stage');if(!st)return;
  var bs=document.querySelectorAll('.inv-ctl button[data-e]');
  function set(e){
    var mv=st.querySelector('model-viewer');if(mv){mv.remove();st.querySelectorAll('img').forEach(function(i){i.style.display=''})}
    st.setAttribute('data-estado',e);
    bs.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-e')===e?'true':'false')});
  }
  bs.forEach(function(b){b.addEventListener('click',function(){
    var e=b.getAttribute('data-e');
    if(e==='3d'){
      bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      var go=function(){
        var mv=document.createElement('model-viewer');
        mv.setAttribute('src',st.getAttribute('data-glb'));
        mv.setAttribute('camera-controls','');mv.setAttribute('auto-rotate','');
        mv.setAttribute('interaction-prompt','none');mv.setAttribute('shadow-intensity','0');
        mv.setAttribute('alt','Inversor solar ilustrativo em 3D, sem marca');
        mv.setAttribute('exposure','1.1');
        st.querySelectorAll('img').forEach(function(i){i.style.display='none'});
        st.appendChild(mv);
      };
      if(window.customElements&&customElements.get('model-viewer')){go();return}
      var s=document.createElement('script');s.type='module';
      s.src='https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js';
      s.onload=go;s.onerror=function(){set('explodido')};document.head.appendChild(s);
    }else set(e);
  })});
})();
/* abre sozinho uma vez ao entrar na tela, se a pessoa ainda nao mexeu */
(function(){
  var st=document.querySelector('.inv-stage');if(!st||!('IntersectionObserver' in window))return;
  var mexeu=false;document.querySelectorAll('.inv-ctl button').forEach(function(b){b.addEventListener('click',function(){mexeu=true})});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.disconnect();
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    setTimeout(function(){if(!mexeu){var b=document.querySelector('.inv-ctl button[data-e="explodido"]');if(b)b.click();mexeu=false}},1100)}})},{threshold:.6});
  io.observe(st);
})();
