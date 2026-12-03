/* SHA-3 (FIPS 202) gọn nhẹ, dùng BigInt-free 32-bit lanes. */
var SHA3=(function(){
var RC=[1,0,32898,0,32906,2147483648,2147516416,2147483648,32907,0,2147483649,0,2147516545,2147483648,32777,2147483648,138,0,136,0,2147516425,0,2147483658,0,2147516555,0,139,2147483648,32905,2147483648,32771,2147483648,32770,2147483648,128,2147483648,32778,0,2147483658,2147483648,2147516545,2147483648,32896,2147483648,2147483649,0,2147516424,2147483648];
var R=[0,1,62,28,27,36,44,6,55,20,3,10,43,25,39,41,45,15,21,8,18,2,61,56,14];
function f(s){var C=new Array(10),D=new Array(10),B=new Array(50);
for(var r=0;r<24;r++){
for(var x=0;x<5;x++){C[2*x]=s[2*x]^s[2*x+10]^s[2*x+20]^s[2*x+30]^s[2*x+40];C[2*x+1]=s[2*x+1]^s[2*x+11]^s[2*x+21]^s[2*x+31]^s[2*x+41];}
for(x=0;x<5;x++){var a=(x+4)%5,b=(x+1)%5;var lo=C[2*b],hi=C[2*b+1];
D[2*x]=C[2*a]^((lo<<1)|(hi>>>31));D[2*x+1]=C[2*a+1]^((hi<<1)|(lo>>>31));}
for(var i=0;i<25;i++){s[2*i]^=D[2*(i%5)];s[2*i+1]^=D[2*(i%5)+1];}
for(x=0;x<5;x++)for(var y=0;y<5;y++){var idx=x+5*y,n=R[idx],l=s[2*idx],h=s[2*idx+1],nl,nh;
if(n===0){nl=l;nh=h}else if(n<32){nl=(l<<n)|(h>>>(32-n));nh=(h<<n)|(l>>>(32-n))}else if(n===32){nl=h;nh=l}else{var m=n-32;nl=(h<<m)|(l>>>(32-m));nh=(l<<m)|(h>>>(32-m))}
var X=y,Y=(2*x+3*y)%5,j=X+5*Y;B[2*j]=nl;B[2*j+1]=nh;}
for(y=0;y<5;y++)for(x=0;x<5;x++){var k=x+5*y,k1=(x+1)%5+5*y,k2=(x+2)%5+5*y;
s[2*k]=B[2*k]^(~B[2*k1]&B[2*k2]);s[2*k+1]=B[2*k+1]^(~B[2*k1+1]&B[2*k2+1]);}
s[0]^=RC[2*r];s[1]^=RC[2*r+1];}}
function hash(bits,bytes){var rate=200-2*(bits/8),s=new Array(50).fill(0);
var p=new Uint8Array(Math.ceil((bytes.length+1)/rate)*rate);p.set(bytes);p[bytes.length]^=0x06;p[p.length-1]^=0x80;
for(var o=0;o<p.length;o+=rate){for(var i=0;i<rate/4;i++){var w=p[o+4*i]|(p[o+4*i+1]<<8)|(p[o+4*i+2]<<16)|(p[o+4*i+3]<<24);s[i]^=w;}f(s);}
var out=new Uint8Array(bits/8);for(i=0;i<out.length;i++)out[i]=(s[i>>2]>>>(8*(i&3)))&255;return out;}
return {sha3_256:function(b){return hash(256,b)},sha3_512:function(b){return hash(512,b)}};})();
if(typeof module!=="undefined")module.exports=SHA3;
