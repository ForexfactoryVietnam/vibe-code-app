(function(){
"use strict";
var enc=new TextEncoder();
var $=function(id){return document.getElementById(id)};
function hex(buf){var b=new Uint8Array(buf),s="";for(var i=0;i<b.length;i++)s+=(b[i]<16?"0":"")+b[i].toString(16);return s}
function b64(buf){var b=new Uint8Array(buf),s="";for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s)}
var subtle=window.crypto&&window.crypto.subtle;
function digest(alg,bytes){
  if(alg==="SHA3-256")return Promise.resolve(SHA3.sha3_256(bytes).buffer);
  if(alg==="SHA3-512")return Promise.resolve(SHA3.sha3_512(bytes).buffer);
  if(!subtle)return Promise.reject(new Error("Trình duyệt cần HTTPS để dùng Web Crypto"));
  return subtle.digest(alg,bytes);
}
var ALGS=[["SHA-256","SHA-256 (Bitcoin, TLS)"],["SHA-512","SHA-512"],["SHA3-256","SHA3-256 (Keccak)"],["SHA3-512","SHA3-512"],["SHA-1","SHA-1 (đã lỗi thời, chỉ để đối chiếu)"]];

/* Tabs */
var tabs=document.querySelectorAll("[role=tab]");
function openTab(id,push){
  tabs.forEach(function(t){var on=t.getAttribute("aria-controls")===id;t.setAttribute("aria-selected",on);t.tabIndex=on?0:-1});
  document.querySelectorAll("[role=tabpanel]").forEach(function(p){p.hidden=p.id!==id});
  if(push&&history.replaceState)history.replaceState(null,"","#"+id);
}
tabs.forEach(function(t){t.addEventListener("click",function(){openTab(t.getAttribute("aria-controls"),true)})});
var start=(location.hash||"").slice(1);if(start&&$(start)&&$(start).getAttribute("role")==="tabpanel")openTab(start,false);

/* Copy buttons */
document.addEventListener("click",function(e){
  var b=e.target.closest("[data-copy]");if(!b)return;
  var el=$(b.getAttribute("data-copy"));var v=el.value!==undefined?el.value:el.textContent;
  if(!v)return;
  (navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(function(){var o=b.textContent;b.textContent="Đã chép ✓";setTimeout(function(){b.textContent=o},1200)},function(){});
});

/* 1. Text hash */
var tIn=$("t-in"),tOut=$("t-out");
function rowHtml(id,label){return '<div class="hrow"><div class="hlab">'+label+'</div><output id="'+id+'" class="hval"></output><button type="button" class="mini" data-copy="'+id+'">Chép</button></div>'}
tOut.innerHTML=ALGS.map(function(a,i){return rowHtml("t-o"+i,a[1])}).join("");
var tTimer;
function textHash(){
  var bytes=enc.encode(tIn.value);$("t-len").textContent=bytes.length+" byte";
  ALGS.forEach(function(a,i){digest(a[0],bytes).then(function(d){$("t-o"+i).textContent=$("t-up").checked?hex(d).toUpperCase():hex(d)},function(err){$("t-o"+i).textContent=err.message})});
}
tIn.addEventListener("input",function(){clearTimeout(tTimer);tTimer=setTimeout(textHash,60)});
$("t-up").addEventListener("change",textHash);
textHash();

/* 2. File hash */
var fIn=$("f-in"),drop=$("f-drop");
function fileHash(file){
  if(!file)return;
  $("f-name").textContent=file.name+" · "+(file.size/1048576).toFixed(2)+" MB";
  $("f-out").innerHTML=ALGS.slice(0,4).map(function(a,i){return rowHtml("f-o"+i,a[1])}).join("");
  if(file.size>512*1048576){$("f-o0").textContent="Tệp lớn hơn 512 MB, trình duyệt có thể không đủ bộ nhớ.";return}
  file.arrayBuffer().then(function(buf){
    var bytes=new Uint8Array(buf);
    ALGS.slice(0,4).forEach(function(a,i){$("f-o"+i).textContent="Đang tính…";setTimeout(function(){digest(a[0],bytes).then(function(d){$("f-o"+i).textContent=hex(d);checkFile()})},10*i)});
  });
}
function checkFile(){
  var want=$("f-cmp").value.trim().toLowerCase().replace(/\s+/g,"");var r=$("f-res");
  if(!want){r.textContent="";r.className="res";return}
  var hit=false;for(var i=0;i<4;i++){var o=$("f-o"+i);if(o&&o.textContent===want)hit=true}
  r.textContent=hit?"✓ Khớp: tệp đúng như nhà phát hành công bố.":"✗ Không khớp với mã nào ở trên. Đừng mở tệp này nếu bạn tải nó từ Internet.";
  r.className="res "+(hit?"ok":"bad");
}
fIn.addEventListener("change",function(){fileHash(fIn.files[0])});
$("f-cmp").addEventListener("input",checkFile);
["dragover","dragenter"].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.add("over")})});
["dragleave","drop"].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.remove("over")})});
drop.addEventListener("drop",function(e){if(e.dataTransfer.files[0])fileHash(e.dataTransfer.files[0])});

/* 3. HMAC-SHA256 */
function hmac(){
  var k=$("h-key").value,m=$("h-msg").value;
  if(!subtle){$("h-hex").textContent="Cần HTTPS để dùng Web Crypto";return}
  subtle.importKey("raw",enc.encode(k),{name:"HMAC",hash:$("h-alg").value},false,["sign"]).then(function(key){return subtle.sign("HMAC",key,enc.encode(m))}).then(function(sig){
    $("h-hex").textContent=hex(sig);$("h-b64").textContent=b64(sig);
    var want=$("h-cmp").value.trim(),r=$("h-res");
    if(!want){r.textContent="";r.className="res";return}
    var ok=want.toLowerCase()===hex(sig)||want===b64(sig)||want.toLowerCase()==="sha256="+hex(sig);
    r.textContent=ok?"✓ Chữ ký hợp lệ: thông điệp không bị sửa và người gửi có đúng khóa.":"✗ Chữ ký không khớp.";r.className="res "+(ok?"ok":"bad");
  },function(){$("h-hex").textContent="Khóa rỗng không được hỗ trợ, hãy nhập khóa."});
}
["h-key","h-msg","h-cmp"].forEach(function(id){$(id).addEventListener("input",hmac)});$("h-alg").addEventListener("change",hmac);
hmac();

/* 4. Password strength (chạy offline, không gửi đi đâu) */
var COMMON=("123456 123456789 12345678 12345 1234567 1234567890 123123 111111 000000 654321 666666 888888 999999 112233 123321 147258369 "+
"password password1 password123 passw0rd admin admin123 root qwerty qwerty123 qwertyuiop asdfgh asdfghjkl zxcvbnm 1q2w3e4r 1qaz2wsx abc123 abcd1234 "+
"iloveyou iloveu letmein welcome monkey dragon football baseball sunshine princess master shadow superman batman trustno1 hello123 "+
"matkhau matkhau123 anhyeuem emyeuanh yeuem yeuanh anhyeuem123 vietnam vietnam123 hanoi saigon hochiminh conyeu meyeu bomeyeu "+
"bitcoin bitcoin123 crypto ethereum binance frogvu forex trader 123qwe qwe123 aa123456 a123456 123456a 123abc").split(" ");
var SEQS=["0123456789","abcdefghijklmnopqrstuvwxyz","qwertyuiop","asdfghjkl","zxcvbnm","1qaz2wsx3edc"];
function hasSeq(p){var l=p.toLowerCase();for(var s=0;s<SEQS.length;s++){var q=SEQS[s],r=q.split("").reverse().join("");for(var i=0;i+4<=q.length;i++){if(l.indexOf(q.substr(i,4))>=0||l.indexOf(r.substr(i,4))>=0)return true}}return false}
function fmtTime(sec){
  if(sec<1)return "dưới 1 giây";
  var u=[[31536000*1e9,"tỷ năm"],[31536000*1e6,"triệu năm"],[31536000*1e3,"nghìn năm"],[31536000,"năm"],[2592000,"tháng"],[86400,"ngày"],[3600,"giờ"],[60,"phút"],[1,"giây"]];
  for(var i=0;i<u.length;i++){if(sec>=u[i][0]){var v=sec/u[i][0];if(i===0&&v>1000)return "lâu hơn tuổi vũ trụ";return (v<10?v.toFixed(1):Math.round(v).toLocaleString("vi-VN"))+" "+u[i][1]}}
}
function strength(p){
  var tips=[],pool=0;
  var lo=/[a-z]/.test(p),up=/[A-Z]/.test(p),dg=/[0-9]/.test(p),sy=/[^A-Za-z0-9]/.test(p);
  if(lo)pool+=26;if(up)pool+=26;if(dg)pool+=10;if(sy)pool+=33;
  var chars=Array.from(p),len=chars.length;
  var bits=len?len*Math.log2(Math.max(pool,1)):0;
  var uniq=new Set(chars).size;
  if(len&&uniq/len<0.5){bits*=0.6;tips.push("Có nhiều ký tự lặp lại.")}
  if(hasSeq(p)){bits-=12;tips.push("Chứa chuỗi dễ đoán như 1234, abcd hay qwer.")}
  if(/(19|20)\d{2}/.test(p)){bits-=6;tips.push("Có năm (ví dụ năm sinh): kẻ tấn công luôn thử những số này trước.")}
  if(/(\d{1,2})[\/\-.]?(\d{1,2})[\/\-.]?(\d{2,4})/.test(p)&&/^\D*\d{6,8}\D*$/.test(p)){bits-=6;tips.push("Trông giống ngày tháng.")}
  var base=p.toLowerCase().replace(/[^a-z]/g,"");
  var common=COMMON.indexOf(p.toLowerCase())>=0;
  if(!common&&base.length>=4){for(var i=0;i<COMMON.length;i++){var c=COMMON[i].replace(/[^a-z]/g,"");if(c.length>=5&&base.indexOf(c)>=0){bits=Math.min(bits,18+Math.max(0,len-c.length)*3);tips.push("Chứa từ rất phổ biến \""+c+"\".");break}}}
  if(common){bits=3;tips.unshift("Nằm trong danh sách mật khẩu phổ biến nhất, bị dò ra ngay lập tức.")}
  bits=Math.max(0,bits);
  if(len<12)tips.push("Nên dài ít nhất 12 ký tự (càng dài càng tốt hơn là thêm ký tự lạ).");
  if(len>=8&&!(up||sy)&&!common)tips.push("Thêm chữ hoa hoặc ký hiệu, hoặc đơn giản là thêm vài từ nữa.");
  return {bits:bits,tips:tips,len:len,pool:pool};
}
var LV=[[0,"Rất yếu","#e0413b"],[28,"Yếu","#f07b2b"],[45,"Trung bình","#e6b412"],[60,"Mạnh","#3db86b"],[80,"Rất mạnh","#109c67"]];
function pw(){
  var p=$("p-in").value,s=strength(p),lv=LV[0];
  for(var i=0;i<LV.length;i++)if(s.bits>=LV[i][0])lv=LV[i];
  var pct=Math.min(100,s.bits/100*100);
  $("p-bar").style.width=(p?Math.max(4,pct):0)+"%";$("p-bar").style.background=lv[2];
  $("p-lv").textContent=p?lv[1]+" · ~"+Math.round(s.bits)+" bit entropy":"Nhập mật khẩu để kiểm tra";
  var guesses=Math.pow(2,s.bits)/2;
  $("p-online").textContent=p?fmtTime(guesses/10):"–";
  $("p-fast").textContent=p?fmtTime(guesses/1e11):"–";
  $("p-slow").textContent=p?fmtTime(guesses/1e5):"–";
  $("p-tips").innerHTML=p?(s.tips.length?s.tips.map(function(t){return "<li>"+t+"</li>"}).join(""):"<li>Tốt. Hãy dùng mật khẩu này cho một tài khoản duy nhất và bật xác thực 2 lớp.</li>"):"";
}
$("p-in").addEventListener("input",pw);
$("p-show").addEventListener("change",function(){$("p-in").type=this.checked?"text":"password"});
pw();
var WORDS=("ech ao sen lua nui song bien may gio trang sao nang mua cay hoa la canh re vang bac dong sat da cat bui khoi lua "+
"meo cho ga vit ca tom cua oc chim ong buom kien voi ngua trau bo de cuu ho bao rong phuong rua "+
"com pho bun mi banh che xoi nem cha gio tra cafe sua muoi duong ot toi gung chanh cam buoi xoai mit dua "+
"xanh do tim hong den trang xam nau cam "+
"nha cua so ban ghe den but sach vo tui mu ao quan giay xe tau thuyen cau duong pho cho truong lop "+
"chay nhay bay boi hat mua cuoi khoc ngu thuc an uong doc viet ve choi lam di ve "+
"an anh ba bay be bo bong bot ca cao cat chan chi chieu chuong co con cong cu cuc cuoi dai dam dan dao dat dau day dem den dep di dinh do doi don dung duoc em ga gan gay ghe gia giai giang giay gioi goc gom gung ha hai hang hanh hat hay he hep hien hoa hoc hoi hong hop hu huong it keo kem khach khe khi khoe kho khong kia kim lam lang lanh lao lau len lich linh lo loi long lon luon luoi ly ma mai man mang mat mau me mem men mien minh moc moi mong mot muc mung muon nam nan nau nem ngay nghe nghi ngoc ngon ngot nguoi nhan nhanh nhat nhe nho nhung noi nong nuoc o oai on ong phai phan phim phong phu qua quan que quen quoc ra rang rau rat reo rieng rung sach sang sau soi son sau song suoi suc tai tam tan tang tay te tet thang thanh thap thay the thi thit tho thu thuoc tia tien tim tinh to toc toi tot tre trong truc tu tuoi tuyet uong van vang vay vien vinh vo vu vui vuon xa xe xem xinh xom xuan yen"
).split(" ").filter(function(w,i,a){return w&&a.indexOf(w)===i});
function randInt(n){var a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a)}while(a[0]>=lim);return a[0]%n}
$("p-gen").addEventListener("click",function(){
  var n=+$("p-words").value,w=[];for(var i=0;i<n;i++)w.push(WORDS[randInt(WORDS.length)]);
  var pass=w.join("-")+"-"+(10+randInt(90));
  $("p-genout").textContent=pass;
  $("p-genbits").textContent="Khoảng "+Math.round(n*Math.log2(WORDS.length)+Math.log2(90))+" bit ngẫu nhiên thực sự ("+n+" từ chọn ngẫu nhiên từ "+WORDS.length+" từ).";
});

/* 5. Mô phỏng đào Bitcoin (Proof of Work) */
var mining=false;
$("m-go").addEventListener("click",function(){
  if(mining){mining=false;return}
  if(!subtle){$("m-log").textContent="Cần HTTPS để dùng Web Crypto";return}
  var data=$("m-data").value,z=+$("m-zero").value,target="0".repeat(z),nonce=0,t0=performance.now(),btn=this;
  mining=true;btn.textContent="Dừng";$("m-log").textContent="Đang thử…";
  function batch(){
    if(!mining){btn.textContent="Bắt đầu đào";return}
    var ps=[];for(var i=0;i<400;i++){(function(n){ps.push(subtle.digest("SHA-256",enc.encode(data+n)).then(function(d){return subtle.digest("SHA-256",d)}).then(function(d){return [n,hex(d)]}))})(nonce++)}
    Promise.all(ps).then(function(rs){
      for(var j=0;j<rs.length;j++){if(rs[j][1].indexOf(target)===0){
        mining=false;btn.textContent="Bắt đầu đào";var sec=(performance.now()-t0)/1000;
        $("m-log").innerHTML="Tìm thấy sau <b>"+(rs[j][0]+1).toLocaleString("vi-VN")+"</b> lần thử ("+sec.toFixed(2)+" giây)<br>nonce = <b>"+rs[j][0]+"</b><br>SHA-256(SHA-256(dữ liệu + nonce)) =<br><code>"+rs[j][1]+"</code>";return}}
      var sec=(performance.now()-t0)/1000;
      $("m-log").textContent="Đã thử "+nonce.toLocaleString("vi-VN")+" lần · "+Math.round(nonce/Math.max(sec,.001)).toLocaleString("vi-VN")+" lần/giây…";
      setTimeout(batch,0);
    });
  }
  batch();
});
})();
