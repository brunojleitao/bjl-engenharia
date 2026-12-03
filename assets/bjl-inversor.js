/* Inversor explodido: botoes montado/explodido (PNG) e 3D so no clique.
   model-viewer e decodificador meshopt sao locais (assets/vendor), sem CDN. O abrir ao rolar esta em bjl-movimento.js. */
(function(){
  var st=document.querySelector('.inv-stage');if(!st)return;
  var base=(document.currentScript&&document.currentScript.src||'').replace(/bjl-inversor\.js.*$/,'');
  var bs=document.querySelectorAll('.inv-ctl button[data-e]');
  function marca(b){bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')})}
  function set(e){
    var mv=st.querySelector('model-viewer');if(mv){mv.remove();st.querySelectorAll('img').forEach(function(i){i.style.display=''})}
    st.classList.remove('carregando');
    st.setAttribute('data-estado',e);
  }
  function carrega(src,ok,erro){
    var s=document.createElement('script');s.type='module';s.src=src;s.onload=ok;s.onerror=erro;document.head.appendChild(s);
  }
  function abre3d(){
    var mv=document.createElement('model-viewer');
    mv.setAttribute('src',st.getAttribute('data-glb'));
    mv.setAttribute('camera-controls','');mv.setAttribute('auto-rotate','');
    mv.setAttribute('interaction-prompt','none');mv.setAttribute('shadow-intensity','0');
    mv.setAttribute('alt','Inversor solar ilustrativo em 3D, sem marca');
    mv.setAttribute('exposure','1.1');
    mv.addEventListener('load',function(){st.classList.remove('carregando')});
    st.querySelectorAll('img').forEach(function(i){i.style.display='none'});
    st.appendChild(mv);
  }
  bs.forEach(function(b){b.addEventListener('click',function(){
    var e=b.getAttribute('data-e');marca(b);
    if(e!=='3d'){set(e);return}
    st.classList.add('carregando');
    var falha=function(){set('explodido');marca(document.querySelector('.inv-ctl button[data-e="explodido"]'))};
    var go=function(){
      var C=customElements.get('model-viewer');
      if(C){C.meshoptDecoderLocation=base+'vendor/meshopt_decoder.js'}
      abre3d();
    };
    if(window.customElements&&customElements.get('model-viewer')){go();return}
    carrega(base+'vendor/model-viewer-3.5.0.min.js',function(){customElements.whenDefined('model-viewer').then(go)},falha);
  })});
})();
