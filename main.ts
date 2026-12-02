import*as fs from'node:fs';
let{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env,
F=Math.floor,
VE={e:'#VALUE!'},DE={e:'#DIV/0!'},RE={e:'#REF!'},NE={e:'#NAME?'},AE={e:'#N/A'},UE={e:'#NUM!'},CE={e:'#CIRC!'},RF,
isE=v=>v&&typeof v=='object',
N=v=>typeof v=='number',S=v=>typeof v=='string',B=v=>typeof v=='boolean',
cc=p=>[p.charCodeAt(0)&31,+p.slice(1)],
TOK=/\d+(?:\.\d+)?|"(?:[^"]|"")*"|\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?|[A-Za-z_][\w.]*|<>|<=|>=|[-+*/^&=<>%(),]/g;
function rf(q){q=q.replaceAll('$','').split(':');let a=cc(q[0]);if(q.length<2)return['r',a[0],a[1],a[0],a[1]];let b=cc(q[1]);return['r',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]}
function parse(s){let t=[],i=0;RF=[];
for(let w of s.match(TOK)){let c=w[0];t.push(+w==w?['l',+w]:c=='"'?['l',w.slice(1,-1).replaceAll('""','"')]:/[A-Z]/.test(w)&&/\d/.test(w)?rf(w):c>='A'&&c!='^'?['w',w.toUpperCase()]:w)}
let is=v=>t[i]==v,
P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5},
E=p=>{let a=U();while(t[i]&&P[t[i]]>=p){let o=t[i++];a=['b',o,a,E(P[o]+1)]}return a},
U=()=>{if(is('-')||is('+'))return['u',t[i++],U()];let a=prim();while(is('%'))i++,a=['p',a];return a},
prim=()=>{let x=t[i++];if(x[0]!='w'){if(typeof x=='string'){let e=E(0);i++;return e}if(x[0]=='r')for(let r=x[2],c;r<=x[4];r++)for(c=x[1];c<=x[3];c++)RF.push(r*32+c);return x}if(is('(')){i++;let a=[];while(!is(')')){a.push(E(0));if(is(','))i++}i++;return['f',x[1],a]}return{TRUE:['l',true],FALSE:['l',false]}[x[1]]||['n',x[1]]};
return E(0)}
function workbook(text){
let cells={},order=[],dep={},circ={};
for(let line of text.split('\n'))if(line){
let[ref,s]=line.split('\t'),x={},K=ref.slice(1)*32+(ref.charCodeAt(0)&31);
if(s[0]=='='){x.ast=parse(s.slice(1));x.rf=RF;order.push(ref)}else x.v=s[0]=="'"?s.slice(1):{TRUE:true,FALSE:false}[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);
cells[K]=x}
for(let k in cells){let x=cells[k];if(x.ast)dep[k]=x.rf.filter(j=>cells[j]?.ast)}
for(let key in dep){let seen={[key]:1},st=[...dep[key]];while(st.length){let k=st.pop();if(k==key){circ[key]=1;break}if(!seen[k])seen[k]=st.push(...dep[k])}}
let NUMRE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/,
toN=v=>N(v)?v:v===null?0:B(v)?v?1:0:(m=>{if(!m)throw VE;let n=+m[1];return m[2]?n/100:n})(NUMRE.exec(v)),
toT=v=>S(v)?v:v===null?'':B(v)?v?'TRUE':'FALSE':v==0?'0':''+ +v.toPrecision(15),
toB=v=>B(v)?v:v===null?false:N(v)?v!=0:/^true$/i.test(v)?true:/^false$/i.test(v)?false:(()=>{throw VE})(),
rk=v=>N(v)?0:S(v)?1:2,
cmp=(a,b)=>{if(a==null)a=N(b)?0:S(b)?'':false;if(b==null)b=N(a)?0:S(a)?'':false;let x=rk(a),y=rk(b);if(x-y)return x<y?-1:1;if(x==1){let s=a.toLowerCase(),t=b.toLowerCase();return(s>t)-(s<t)}return(a>b)-(a<b)},
fin=x=>isFinite(x)?x:(()=>{throw UE})(),
rect=n=>n[0]=='r'?n.slice(1):null,
cs=(q,k)=>{let o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++){try{o.push(get(c,r))}catch(e){if(k)o.push(e);else throw e}}return o},
ce=q=>cs(q,1),
Z=n=>Math.trunc(toN(ev(n))),
MM=(a,f)=>{let x=nums(a);return x.length?f(...x):0},
nums=a=>a.flatMap(n=>{let q=rect(n);return q?cs(q).filter(N):toN(ev(n))}),
look=(v,l,t)=>{let w=rk(v),f=-1;for(let k=0,x;k<l.length;k++){x=l[k];if(x==null||isE(x)||rk(x)!=w)continue;let o=cmp(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
function argc(a,l,h){if(a.length<l||a.length>h)throw VE}
function bin(op,a,b){
if(op=='&')return toT(a)+toT(b);
if(op[0]>'9'&&op!='^'){let o=cmp(a,b);return{'=':o==0,'<>':o!=0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}
let x=toN(a),y=toN(b);
if(op=='/'){if(y==0)throw DE;return fin(x/y)}
if(op!='^')return fin(op=='+'?x+y:op=='-'?x-y:x*y);
if(x==0&&y==0)throw UE;if(x==0&&y<0)throw DE;let p=x**y;if(p!=p)throw UE;return fin(p)}
function ev(n){let k=n[0];if(k=='l')return n[1];if(k=='r'){if(n[1]-n[3]||n[2]-n[4])throw VE;return get(n[1],n[2])}if(k=='n')throw NE;if(k=='u'){let v=ev(n[2]);if(n[1]=='+')return v;v=toN(v);return v==0?0:-v}if(k=='p')return toN(ev(n[1]))/100;if(k=='f')return(FN[n[1]]||(()=>{throw NE})())(n[2]);return bin(n[1],ev(n[2]),ev(n[3]))}
function get(c,r){let k=r*32+c,x=cells[k];if(!x||!x.ast)return x?x.v:null;if(circ[k])throw CE;try{x.v??=ev(x.ast)??0}catch(e){x.v=e}if(isE(x.v))throw x.v;return x.v}
function side(a,l){argc(a,1,2);let t=toT(ev(a[0])),n=a.length>1?Z(a[1]):1;if(n<0)throw VE;return l?t.slice(0,n):n?t.slice(-n):''}
function part(a,k){argc(a,1,1);let n=F(toN(ev(a[0])));if(n<61||n>2958465)throw UE;let D=new Date((n-25569)*864e5);return[D.getUTCFullYear(),D.getUTCMonth()+1,D.getUTCDate()][k]}
let FN={
SUM:a=>fin(nums(a).reduce((s,v)=>s+v,0)),
AVERAGE:a=>{let x=nums(a);if(!x.length)throw DE;return fin(FN.SUM(a)/x.length)},
MIN:a=>MM(a,Math.min),
MAX:a=>MM(a,Math.max),
COUNT:a=>{let n=0;for(let t of a){let q=rect(t);if(q)n+=ce(q).filter(N).length;else{try{let v=ev(t);n+=N(v)||B(v)||S(v)&&(toN(v),1)}catch{}}}return n},
IF:a=>{argc(a,2,3);let c=toB(ev(a[0]));return c?ev(a[1]):a.length==3?ev(a[2]):false},
VLOOKUP:a=>{argc(a,3,4);let v=ev(a[0]);if(v===null)throw AE;let q=rect(a[1]);if(!q)throw VE;let col=Z(a[2]),ap=a.length==4?toB(ev(a[3])):true;if(col<1)throw VE;if(col>q[2]-q[0]+1)throw RE;let k=look(v,ce([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)throw AE;return get(q[0]+col-1,q[1]+k)},
INDEX:a=>{argc(a,2,3);let q=rect(a[0]);if(!q)throw VE;let row=Z(a[1]),col=1;if(a.length==3)col=Z(a[2]);else if(q[1]==q[3]&&q[2]>q[0]){col=row;row=1}if(row<1||col<1)throw VE;if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)throw RE;return get(q[0]+col-1,q[1]+row-1)},
MATCH:a=>{argc(a,2,3);let v=ev(a[0]);if(v===null)throw AE;let q=rect(a[1]);if(!q)throw VE;let t=1;if(a.length==3)t=Math.sign(Z(a[2]));if(q[1]!=q[3]&&q[0]!=q[2])throw AE;let k=look(v,ce(q),t);if(k<0)throw AE;return k+1},
CONCAT:a=>a.flatMap(n=>{let q=rect(n);return q?cs(q):[ev(n)]}).map(toT).join(''),
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{argc(a,1,1);return toT(ev(a[0])).length},
DATE:a=>{argc(a,3,3);let p=a.map(Z),[y,m]=p;if(y<1900||y>9999)throw UE;let mo=y*12+(m-1),yy=F(mo/12),s=Date.UTC(yy+400,mo-yy*12,1)/864e5-120528+(p[2]-1);if(!(s>=61&&s<=2958465))throw UE;return s},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
return order.map(r=>{try{let v=get(r.charCodeAt(0)&31,r.slice(1));return r+'\t'+(isE(v)?v.e:B(v)?v?'TRUE':'FALSE':S(v)?JSON.stringify(v):''+(v==0?0:v))+'\n'}catch(e){return r+'\t'+e.e+'\n'}}).join('')
}
for(let id of fs.readdirSync(I)){let o=O+'/'+id;fs.mkdirSync(o,{recursive:true});fs.writeFileSync(o+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
