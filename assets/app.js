(function(){
"use strict";
var GN="__gan_nham__";
var state={theme:"",field:"",person:"",q:""};
var quotes=[],people={},themes=[],misattr=[];
function norm(s){return (s||"").toLowerCase().replace(/đ/g,"d").normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
function initials(n){var p=n.replace(/[^\p{L}\s]/gu,"").trim().split(/\s+/);return (p.length>1?p[0][0]+p[p.length-1][0]:p[0].slice(0,2)).toUpperCase();}
var portraits={};
function avatar(p){
  var a=p&&portraits[p.ten];
  if(a){var i=el("img","avatar");i.src=a.thumb;i.alt="Ảnh "+p.ten;i.loading="lazy";i.title="Ảnh: "+a.artist+" · "+a.license;return i;}
  return el("div","avatar",initials(p?p.ten:"?"));
}
function credit(p){
  var a=p&&portraits[p.ten];if(!a)return null;
  var d=el("div","credit");var l=el("a",null,"Ảnh: "+(a.artist||"không rõ tác giả")+" · "+a.license+" · Wikimedia Commons");
  l.href="https://commons.wikimedia.org/wiki/"+encodeURIComponent(a.file.replace(/ /g,"_"));l.target="_blank";l.rel="noopener";d.appendChild(l);return d;
}
function chunks(a,n){var r=[];for(var i=0;i<a.length;i+=n)r.push(a.slice(i,i+n));return r;}
function strip(h){var d=document.createElement("div");d.innerHTML=h||"";return (d.textContent||"").replace(/\s+/g," ").trim().slice(0,80);}
function loadPortraits(){
  var KEY="vinhan-anh-v2-"+Object.keys(people).length;
  try{var c=JSON.parse(localStorage.getItem(KEY)||"null");if(c&&Date.now()-c.t<7*864e5){portraits=c.d;render();return;}}catch(e){}
  var list=Object.keys(people).filter(function(n){return people[n].wiki;});
  var byTitle={};list.forEach(function(n){byTitle[people[n].wiki.replace(/_/g," ")]=n;});
  var found={};
  Promise.all(chunks(list,40).map(function(g){
    var u="https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail|name&pithumbsize=160&titles="+encodeURIComponent(g.map(function(n){return people[n].wiki;}).join("|"));
    return fetch(u).then(function(r){return r.json();}).then(function(j){
      var map={};(j.query.normalized||[]).forEach(function(x){map[x.to]=x.from;});
      var red={};(j.query.redirects||[]).forEach(function(x){red[x.to]=x.from;});
      Object.keys(j.query.pages||{}).forEach(function(k){var pg=j.query.pages[k];if(!pg.pageimage||!pg.thumbnail)return;
        var t=pg.title;var orig=red[t]||t;orig=map[orig]||orig;var n=byTitle[orig.replace(/_/g," ")];
        if(n&&pg.thumbnail.source.indexOf("/wikipedia/commons/")>0)found[n]={file:"File:"+pg.pageimage,thumb:pg.thumbnail.source};});
    });
  })).then(function(){
    var names=Object.keys(found);
    return Promise.all(chunks(names,40).map(function(g){
      var u="https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=extmetadata&iiextmetadatafilter=Artist|LicenseShortName&titles="+encodeURIComponent(g.map(function(n){return found[n].file;}).join("|"));
      return fetch(u).then(function(r){return r.json();}).then(function(j){
        var norm={};(j.query.normalized||[]).forEach(function(x){norm[x.to]=x.from;});
        Object.keys(j.query.pages||{}).forEach(function(k){var pg=j.query.pages[k];if(pg.missing!==undefined||!pg.imageinfo)return;
          var m=pg.imageinfo[0].extmetadata||{};var lic=(m.LicenseShortName&&m.LicenseShortName.value)||"";
          if(!lic||/fair use|non-free|copyrighted/i.test(lic))return;
          var f=norm[pg.title]||pg.title;
          g.forEach(function(n){if(found[n].file.replace(/_/g," ")===f.replace(/_/g," ")||found[n].file.replace(/_/g," ")===pg.title){portraits[n]={file:pg.title,thumb:found[n].thumb,license:lic,artist:strip(m.Artist&&m.Artist.value)};}});
        });
      });
    }));
  }).then(function(){try{localStorage.setItem(KEY,JSON.stringify({t:Date.now(),d:portraits}));}catch(e){}render();})
  .catch(function(e){console.warn("Không tải được ảnh",e);});
}
var V=(document.currentScript&&document.currentScript.src.split("?v=")[1])||"";
function load(u){return fetch(u+(V?"?v="+V:"")).then(function(r){if(!r.ok)throw new Error(u);return r.json();});}
load("data/index.json").then(function(idx){
  return Promise.all([load("data/nhan-vat.json"),load("data/gan-nham.json")].concat(idx.chu_de.map(function(s){return load("data/chu-de/"+s+".json");})));
}).then(function(res){
  res[0].forEach(function(p){people[p.ten]=p;});
  misattr=res[1];
  themes=res.slice(2);
  themes.forEach(function(t){t.cau_noi.forEach(function(q){q.chu_de=t.slug;q.ten_chu_de=t.ten;var p=people[q.tac_gia]||{};q._s=norm([q.cau,q.nguyen_van,q.tac_gia,q.nguon,q.nam,q.ghi_chu,q.giai_thich,t.ten,p.linh_vuc,p.quoc_gia].join(" "));quotes.push(q);});});
  misattr.forEach(function(m){m._s=norm([m.cau,m.nguyen_van,m.thuong_gan_cho,m.su_that].join(" "));});
  setup();readHash();render();loadPortraits();
}).catch(function(e){document.getElementById("list").appendChild(el("p","empty","Không tải được dữ liệu. Nếu bạn mở file trực tiếp trên máy, hãy chạy một máy chủ web nhỏ (xem README)."));console.error(e);});

function setup(){
  var nav=document.getElementById("themes");
  var all=[{slug:"",ten:"Tất cả"}].concat(themes).concat([{slug:GN,ten:"Câu hay bị gán nhầm"}]);
  all.forEach(function(t){var b=el("button","chip",t.ten);b.type="button";b.dataset.slug=t.slug;b.onclick=function(){state.theme=t.slug;render();};nav.appendChild(b);});
  var fields={};Object.keys(people).forEach(function(n){fields[people[n].linh_vuc]=1;});
  var fs=document.getElementById("field");
  var vn=el("option",null,"Người Việt Nam");vn.value="@vn";fs.appendChild(vn);
  Object.keys(fields).sort().forEach(function(f){var o=el("option",null,f);o.value=f;fs.appendChild(o);});
  fs.onchange=function(){state.field=fs.value;render();};
  var ps=document.getElementById("person");
  Object.keys(people).sort(function(a,b){return a.localeCompare(b,"vi");}).forEach(function(n){var o=el("option",null,n);o.value=n;ps.appendChild(o);});
  ps.onchange=function(){state.person=ps.value;render();};
  var qi=document.getElementById("q");var t;qi.oninput=function(){clearTimeout(t);t=setTimeout(function(){state.q=qi.value;render();},120);};
  document.getElementById("random").onclick=randomQuote;
  buildPeople();
  window.addEventListener("hashchange",function(){readHash();render();});
}
function fieldOk(name){var p=people[name];if(!state.field)return true;if(!p)return false;if(state.field==="@vn")return p.quoc_gia==="Việt Nam";return p.linh_vuc===state.field;}
function match(q){
  if(state.theme&&state.theme!==GN&&q.chu_de!==state.theme)return false;
  if(state.person&&q.tac_gia!==state.person)return false;
  if(!fieldOk(q.tac_gia))return false;
  if(state.q){var w=norm(state.q).split(/\s+/).filter(Boolean);for(var i=0;i<w.length;i++)if(q._s.indexOf(w[i])<0)return false;}
  return true;
}
function card(q){
  var c=el("article","card");c.id=q.id;
  c.appendChild(el("p","quote",q.cau));
  if(q.nguyen_van)c.appendChild(el("p","orig",q.nguyen_van));
  if(q.giai_thich)c.appendChild(el("p","explain","Hiểu đơn giản: "+q.giai_thich));
  if(q.hinh){var v=el("figure","visual");var im=el("img");im.src=q.hinh;im.alt="Hình minh họa cho câu nói";im.loading="lazy";v.appendChild(im);c.appendChild(v);}
  var p=people[q.tac_gia];var w=el("div","who");w.appendChild(avatar(p));
  var box=el("div");var a=el("a",null,q.tac_gia);a.href="#nguoi="+encodeURIComponent(q.tac_gia);box.appendChild(a);
  if(p)box.appendChild(el("div","meta",p.mo_ta+" · "+p.nam));
  var cr=credit(p);if(cr)box.appendChild(cr);
  w.appendChild(box);c.appendChild(w);
  var s=el("div","src");s.appendChild(el("span","tag",q.ten_chu_de));s.appendChild(document.createTextNode("Nguồn: "+q.nguon+(q.nam&&q.nguon.indexOf(q.nam)<0?" ("+q.nam+")":"")));
  if(q.ghi_chu){s.appendChild(el("br"));s.appendChild(document.createTextNode("Ghi chú: "+q.ghi_chu));}
  c.appendChild(s);return c;
}
function gnCard(m){
  var c=el("article","card gn");c.id=m.id;
  c.appendChild(el("p","quote","“"+m.cau+"”"));
  c.appendChild(el("p","orig",m.nguyen_van));
  var w=el("p");w.appendChild(document.createTextNode("Thường gán cho: "));w.appendChild(el("span","wrongby",m.thuong_gan_cho));c.appendChild(w);
  c.appendChild(el("div","src","Sự thật: "+m.su_that));return c;
}
function render(){
  document.querySelectorAll(".chip").forEach(function(b){b.classList.toggle("on",b.dataset.slug===state.theme);});
  document.getElementById("field").value=state.field;document.getElementById("person").value=state.person;
  var list=document.getElementById("list");list.innerHTML="";
  var ms=document.getElementById("misattr"),ml=document.getElementById("misattr-list");ml.innerHTML="";
  var onlyGN=state.theme===GN;
  var shown=onlyGN?[]:quotes.filter(match);
  shown.forEach(function(q){list.appendChild(card(q));});
  var gm=misattr.filter(function(m){if(state.person||state.field)return false;if(state.q){var w=norm(state.q).split(/\s+/).filter(Boolean);for(var i=0;i<w.length;i++)if(m._s.indexOf(w[i])<0)return false;}return onlyGN||(!state.theme&&!!state.q);});
  gm.forEach(function(m){ml.appendChild(gnCard(m));});
  ms.hidden=gm.length===0;
  var txt=onlyGN?gm.length+" câu hay bị gán nhầm":shown.length+" câu nói"+(gm.length?" · "+gm.length+" câu hay bị gán nhầm":"");
  document.getElementById("count").textContent=txt;
  if(!shown.length&&!gm.length)list.appendChild(el("p","empty","Không tìm thấy câu nào phù hợp."));
}
function randomQuote(){
  state={theme:"",field:"",person:"",q:""};document.getElementById("q").value="";
  var q=quotes[Math.floor(Math.random()*quotes.length)];render();
  var c=document.getElementById(q.id);if(c){c.scrollIntoView({behavior:"smooth",block:"center"});c.classList.add("flash");setTimeout(function(){c.classList.remove("flash");},2000);}
}
function readHash(){
  var h=decodeURIComponent(location.hash.slice(1));
  if(h.indexOf("nguoi=")===0){state.person=h.slice(6);state.theme="";state.field="";}
  else if(h.indexOf("chu-de=")===0){state.theme=h.slice(7);}
}
function buildPeople(){
  var box=document.getElementById("people");var by={};
  Object.keys(people).forEach(function(n){var f=people[n].linh_vuc;(by[f]=by[f]||[]).push(n);});
  var counts={};quotes.forEach(function(q){counts[q.tac_gia]=(counts[q.tac_gia]||0)+1;});
  Object.keys(by).sort().forEach(function(f){
    box.appendChild(el("h3",null,f));var ul=el("ul");
    by[f].sort(function(a,b){return a.localeCompare(b,"vi");}).forEach(function(n){var li=el("li");var b=el("button",null,n+" ("+(counts[n]||0)+")");b.type="button";b.onclick=function(){location.hash="nguoi="+encodeURIComponent(n);window.scrollTo({top:0,behavior:"smooth"});};li.appendChild(b);ul.appendChild(li);});
    box.appendChild(ul);
  });
}
})();
