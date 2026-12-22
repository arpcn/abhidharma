/* 在線版 catalog 兩頁共用的 PDF 目錄：只讀寫瀏覽器記錄，不依賴本機文件，無混合模式 */
(function(global){
  'use strict';
  var LS_CUR='tripitaka_site_pdfroot', LS_HIST='tripitaka_site_pdfhist', DEFAULT_ROOT='';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function normRoot(s){
    s=String(s==null?'':s).trim();
    if(!s)return DEFAULT_ROOT;
    if(!/[\/\\]$/.test(s))s+='/';
    return s;
  }
  function shortRoot(r){
    if(!r)return '';
    var s=String(r).replace(/\/+$/,'');
    try{s=decodeURIComponent(s);}catch(e){}
    var origin='';
    var dm=s.match(/^file:\/\/\/?([A-Za-z]):/i)||s.match(/^([A-Za-z]):\//);
    if(dm)origin=dm[1].toUpperCase()+':';
    else{
      var hm=s.match(/^https?:\/\/([^\/]+)/i);
      if(hm){
        var ps=hm[1].toLowerCase().split('.');
        origin=ps.find(function(p){return p&&!/^(pan|www|disk|com|cn|net|org)$/i.test(p);})||ps[0];
      }
    }
    s=s.replace(/^file:\/\//i,'').replace(/^https?:\/\//i,'');
    var skip=/^(matrix-files|pdf|disk|pdfview|path=?|[^/]*\.pdf)$/i;
    var parts=s.split(/[/?&]/).filter(Boolean).filter(function(x){return !skip.test(x)&&!/^[A-Za-z]:$/.test(x);});
    var brief=parts.slice(-1)[0]||s;
    var out=(origin?origin+'/':'')+brief;
    return out.length>26?'…'+out.slice(-24):out;
  }
  var hist=[], PDFROOT=DEFAULT_ROOT;
  try{var a=JSON.parse(localStorage.getItem(LS_HIST)||'[]');if(Array.isArray(a))hist=a.map(normRoot).filter(Boolean);}catch(e){}
  if(!hist.length){try{var old=localStorage.getItem(LS_CUR);if(old)hist=[normRoot(old)];}catch(e){}}
  try{PDFROOT=normRoot(localStorage.getItem(LS_CUR));}catch(e){PDFROOT=DEFAULT_ROOT;}
  function el(id){return document.getElementById(id);}
  function stat(msg){
    var s=el('pdfstat');
    if(s)s.textContent=msg||(PDFROOT?'（已設置，存於本機瀏覽器）':'（尚未設置：請填網盤 PDF 根目錄）');
  }
  function renderHist(){
    var dl=el('pdfhist'), sel=el('pdfpick');
    if(dl)dl.innerHTML=hist.map(function(h){return '<option value="'+esc(h)+'">';}).join('');
    if(sel){
      sel.innerHTML='<option value="" disabled>'+hist.length+' 條歷史</option>'+
        hist.map(function(h){return '<option value="'+esc(h)+'" title="'+esc(h)+'">'+esc(shortRoot(h))+'</option>';}).join('');
      sel.value=PDFROOT;if(!sel.value)sel.selectedIndex=0;
    }
  }
  var onChange=null;
  function setRoot(v,remember){
    PDFROOT=normRoot(v);
    var i=el('pdfroot');if(i)i.value=PDFROOT;
    if(remember){
      hist=[PDFROOT].concat(hist.filter(function(h){return h!==PDFROOT;})).slice(0,12);
      try{localStorage.setItem(LS_HIST,JSON.stringify(hist));}catch(e){}
    }
    try{localStorage.setItem(LS_CUR,PDFROOT);}catch(e){}
    renderHist();stat(remember?'已套用並記錄':'已套用');
    if(onChange)onChange();
  }
  function apply(){
    var i=el('pdfroot');
    if(!i||!i.value.trim()){stat('請先輸入 PDF 目錄');return;}
    setRoot(i.value,true);
  }
  /* 網盤前綴按百度規則編碼：encodeURI 編中文／空格，但保留方括號 [ ]；#page= 不編碼 */
  function href(url){
    if(!PDFROOT)return '';
    var s=String(url||''), hash='', k=s.indexOf('#');
    if(k>=0){hash=s.slice(k);s=s.slice(0,k);}
    var enc=/^https?:\/\//i.test(PDFROOT)?encodeURI(s).replace(/%5B/g,'[').replace(/%5D/g,']'):s;
    return PDFROOT+enc+hash;
  }
  function init(cb){
    onChange=cb||null;
    var i=el('pdfroot');
    if(i){i.value=PDFROOT;i.addEventListener('keydown',function(e){if(e.key==='Enter')apply();});}
    var a=el('pdfapply');if(a)a.onclick=apply;
    var p=el('pdfpick');if(p)p.onchange=function(e){if(e.target.value)setRoot(e.target.value,true);};
    var r=el('pdfreset');if(r)r.onclick=function(){if(i){i.value='';i.focus();}};
    var c=el('pdfclear');if(c)c.onclick=function(){hist=[];try{localStorage.removeItem(LS_HIST);}catch(e){}renderHist();stat('歷史已清空');};
    renderHist();stat();
  }
  global.TMSITEPDF={init:init,href:href,root:function(){return PDFROOT;}};
})(window);
