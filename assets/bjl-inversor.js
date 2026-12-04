/* Inversor: montado/explodido (imagens) e 3D so no clique. No 3D ha o botao "Explodir no 3D" (animacao "explodir" do GLB, 1,3x; remonta ao contrario).
   model-viewer e decodificador meshopt sao locais (assets/vendor), sem CDN. O abrir ao rolar esta em bjl-movimento.js. */
(function(){
  var st=document.querySelector('.inv-stage');if(!st)return;
  var base=(document.currentScript&&document.currentScript.src||'').replace(/bjl-inversor\.js.*$/,'');
  var bs=document.querySelectorAll('.inv-ctl button[data-e]');
  var bx=document.querySelector('.inv-ctl button[data-x]');
  var D=2.2083,VEL=1.3,aberto=false,mv=null,cam=null;
  /* Explodido: a tampa sobe e sai do quadro. Afasta a camera (raio x1,35) e sobe o alvo (+0,24 m, a tampa sobe 0,58 m); ao montar, volta ao enquadramento original. */
  var AFASTA=1.35,SOBE=0.24;
  function marca(b){bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')})}
  function rotulo(){if(!bx)return;bx.setAttribute('aria-pressed',aberto?'true':'false');bx.textContent=aberto?'Montar no 3D':'Explodir no 3D'}
  function set(e){
    var m=st.querySelector('model-viewer');if(m){m.remove();st.querySelectorAll('img').forEach(function(i){i.style.display=''})}
    mv=null;cam=null;aberto=false;if(bx){bx.hidden=true;rotulo()}
    st.classList.remove('carregando');
    st.setAttribute('data-estado',e);
  }
  function carrega(src,ok,erro){
    var s=document.createElement('script');s.type='module';s.src=src;s.onload=ok;s.onerror=erro;document.head.appendChild(s);
  }
  function abre3d(){
    mv=document.createElement('model-viewer');
    mv.setAttribute('src',st.getAttribute('data-glb'));
    mv.setAttribute('camera-controls','');mv.setAttribute('animation-name','explodir');
    mv.setAttribute('camera-orbit','-40deg 62deg auto');mv.setAttribute('max-camera-orbit','auto auto 4m');
    mv.setAttribute('interaction-prompt','none');mv.setAttribute('shadow-intensity','0');
    mv.setAttribute('alt','Inversor solar ilustrativo em 3D, sem marca');
    mv.setAttribute('exposure','1.1');
    mv.addEventListener('load',function(){mv.pause();mv.currentTime=0;var o=mv.getCameraOrbit(),t=mv.getCameraTarget();cam={th:o.theta,ph:o.phi,r:o.radius,x:t.x,y:t.y,z:t.z};st.classList.remove('carregando');if(bx){bx.hidden=false;rotulo()}});
    st.querySelectorAll('img').forEach(function(i){i.style.display='none'});
    st.appendChild(mv);
  }
  function enquadra(abre){
    if(!cam)return;var o=mv.getCameraOrbit();
    mv.cameraTarget=cam.x+'m '+(cam.y+(abre?SOBE:0))+'m '+cam.z+'m';
    mv.cameraOrbit=o.theta+'rad '+o.phi+'rad '+(cam.r*(abre?AFASTA:1))+'m';
  }
  function vai(abre){
    if(!mv)return;
    mv.pause();mv.timeScale=abre?VEL:-VEL;mv.currentTime=abre?0:D;
    mv.play({repetitions:1});aberto=abre;rotulo();enquadra(abre);
  }
  if(bx)bx.addEventListener('click',function(){vai(!aberto)});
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
