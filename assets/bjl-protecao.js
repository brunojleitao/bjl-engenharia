/* BJL: travas de copyright (Bruno, 02/12/2026). Honesto: nao impedem print de tela;
   a protecao real e marca d'agua + metadado + guarda dos originais datados. */
(function(){
  var alvo='img,video,model-viewer,.inv-stage,figure';
  document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest(alvo))e.preventDefault()});
  document.addEventListener('dragstart',function(e){if(e.target.tagName==='IMG')e.preventDefault()});
  function aplica(){
    var i,v=document.querySelectorAll('video');
    for(i=0;i<v.length;i++){v[i].setAttribute('controlsList','nodownload noremoteplayback');v[i].setAttribute('disablePictureInPicture','');v[i].setAttribute('disableRemotePlayback','')}
    var f=document.querySelectorAll('figure.media,.galeria figure,figure.vid');
    for(i=0;i<f.length;i++){if(f[i].querySelector('img,video'))f[i].classList.add('wm')}
    var s=document.querySelectorAll('.inv-stage');for(i=0;i<s.length;i++)s[i].classList.add('wm');
    var ft=document.querySelector('footer .wrap');
    if(ft&&!ft.querySelector('.copy-rodape')){var d=document.createElement('div');d.className='copy-rodape';
      d.textContent='© 2026 BJL Soluções Inteligentes Engenharia Elétrica. Todos os direitos reservados. Reprodução proibida (Lei 9.610/98).';ft.appendChild(d)}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',aplica);else aplica();
  window.addEventListener('load',aplica);
})();
