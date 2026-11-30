// build-v6: G1-Sandwich + solveG1/h2 + (14,5) harvester + 3-axis IDA* + GLOBAL NODE BUDGET.
// Single file, pure JS, Zero-WASM. v5 monolith + v4's proven solveG1 (cpSlice2/epSlice2)
// restored into the sandwich probe, and Aris's global WORK budget replacing
// every per-cube cap. Budgeting is by NODE COUNT, never by the clock:
// competition.yaml l.51 "budget the wall by work, not by the clock".
// One shared counter WORK_USED (WORK units) is checked by every DFS.
// Weights: sandwich node = 1, solveG1 DFS node = 3, 3-axis IDA* node = 27
// (sandwich ~8M nodes/s, IDA* ~0.3M nodes/s on this VM; 8/0.3 = 26.7 -> 27).
import{readFileSync,readdirSync,mkdirSync,writeFileSync}from'node:fs';
const FC=[85,82,70,68,76,66],FH='URFDLB';
const CPs="301245674120756315230467012356740263415701374526";
const COs="000000002001100212002100000000000120021000120021";
const EPs="3012456789:;8123;56749:00923486715:;0123567489:;01:34597826;012;456:8937";
const EOs="000000000000000000000000010001001100000000000000000000000000000100010011";
const CF=")*5'3G!EP#N,>;0<M9BVKD2T";
const EF="&+(4$F\"OA1=:?LCU8-6JSHQ/";
const CN="URFUFLULBUBRDFRDLFDBLDRB";
const EN="URUFULUBDRDFDLDBFRFLBLBR";
const RP="210/.-,+*58;47:369#&)\"%(!$'EFGHIJKLMTQNUROVSP>AD=@C<?B";
const FS=[1,2,0,4,5,3];
const GU="#&)\"%(!$'3456789:;EFGHIJKLMB?<C@=DA>NOPQRSTUV*+,-./012";
const GF="DCBA@?>=<MLKJIHGFE;:9876543)('&%$#\"!210/.-,+*VUTSRQPON";
const GL="#\"!&%$)('GFEJIHMLK543876;:9>=<A@?DCB,+*/.-210PONSRQVUT";
export const M2=[0,1,2,4,7,9,10,11,13,16];
export const P2M=[1,1,1,0,1,0,0,1,0,1,1,1,0,1,0,0,1,0];
export const MF=[0,0,0,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5];
const P3=[1,3,9,27,81,243,729],P2=[1,2,4,8,16,32,64,128,256,512,1024];
const FT=[1,1,2,6,24,120,720,5040,40320];
const cf=(i,n)=>CF.charCodeAt(i*3+n)-33,ef=(i,n)=>EF.charCodeAt(i*2+n)-33;
export function S0(){const s=new Int32Array(40);for(let i=0;i<8;i++)s[i]=i;for(let i=0;i<12;i++)s[16+i]=i;return s;}
export function cm(a,ao,b,bo,o){for(let j=0;j<8;j++){o[j]=a[ao+b[bo+j]];o[8+j]=(a[ao+8+b[bo+j]]+b[bo+8+j])%3;}for(let j=0;j<12;j++){o[16+j]=a[ao+16+b[bo+16+j]];o[28+j]=(a[ao+28+b[bo+16+j]]+b[bo+28+j])%2;}return o;}
const BF=[];
for(let f=0;f<6;f++){const s=S0();for(let j=0;j<8;j++){s[j]=CPs.charCodeAt(f*8+j)-48;s[8+j]=COs.charCodeAt(f*8+j)-48;}for(let j=0;j<12;j++){s[16+j]=EPs.charCodeAt(f*12+j)-48;s[28+j]=EOs.charCodeAt(f*12+j)-48;}BF.push(s);}
export const MC=new Int32Array(18*40);
{const t=new Int32Array(40);
for(let m=0;m<18;m++){const f=(m/3)|0,r=(m%3)+1,b=m*40;
for(let i=0;i<8;i++)MC[b+i]=i;for(let i=0;i<12;i++)MC[b+16+i]=i;
for(let k=0;k<r;k++){cm(MC,b,BF[f],0,t);MC.set(t,b);}}}
export function tf(st){const o=new Array(54);for(let i=0;i<6;i++)o[9*i+4]=FC[i];for(let i=0;i<8;i++)for(let n=0;n<3;n++)o[cf(i,(n+st[8+i])%3)]=CN.charCodeAt(st[i]*3+n);for(let i=0;i<12;i++)for(let n=0;n<2;n++)o[ef(i,(n+st[28+i])%2)]=EN.charCodeAt(st[16+i]*2+n);return o;}
export function ff(s){if(s.length!==54)return null;for(let i=0;i<54;i++)if(FC.indexOf(s[i])<0)return null;for(let i=0;i<6;i++)if(s[9*i+4]!==FC[i])return null;const st=S0(),sc=new Array(8).fill(false);
for(let i=0;i<8;i++){let o=0;while(o<3&&s[cf(i,o)]!==85&&s[cf(i,o)]!==68)o++;if(o===3)return null;const c1=s[cf(i,(o+1)%3)],c2=s[cf(i,(o+2)%3)],w=s[cf(i,o)];let j=-1;for(let k=0;k<8;k++)if(CN.charCodeAt(k*3)===w&&CN.charCodeAt(k*3+1)===c1&&CN.charCodeAt(k*3+2)===c2){j=k;break;}if(j<0||sc[j])return null;sc[j]=true;st[i]=j;st[8+i]=o;}
const se=new Array(12).fill(false);
for(let i=0;i<12;i++){const a=s[ef(i,0)],b=s[ef(i,1)];let j=-1,o=0;for(let k=0;k<12;k++)if(EN.charCodeAt(k*2)===a&&EN.charCodeAt(k*2+1)===b){j=k;o=0;break;}if(j<0)for(let k=0;k<12;k++)if(EN.charCodeAt(k*2)===b&&EN.charCodeAt(k*2+1)===a){j=k;o=1;break;}if(j<0||se[j])return null;se[j]=true;st[16+i]=j;st[28+i]=o;}
const bk=tf(st);for(let i=0;i<54;i++)if(bk[i]!==s[i])return null;return st;}
export function rf(s,t){t=((t%3)+3)%3;let c=s.slice();while(t-->0){const o=new Array(54);for(let i=0;i<54;i++)o[RP.charCodeAt(i)-33]=FC[FS[FC.indexOf(c[i])]];c=o;}return c;}
export function apS(st,k){const c=ff(rf(tf(st),k));if(!c)throw new Error('apS');return c;}
export function inv(st){const o=S0();for(let i=0;i<8;i++){o[st[i]]=i;o[8+st[i]]=(3-st[8+i])%3;}for(let i=0;i<12;i++){o[16+st[16+i]]=i;o[28+st[16+i]]=st[28+i];}return o;}
export function mn(m){const f=FH[(m/3)|0],p=m%3;return p===0?f:p===1?f+'2':f+"'";}
export function iv(m){const p=m%3;return p===1?m:p===0?m+2:m-2;}
export function sm(seq){const o=[];for(let i=0;i<seq.length;i++){const m=seq[i],f=(m/3)|0,q=(m%3)+1,n=o.length;if(n>0){const t=o[n-1],tf2=(t/3)|0;if(tf2===f){const tq=(t%3)+1,s=(tq+q)%4;o.pop();if(s!==0)o.push(f*3+(s-1));continue;}}o.push(m);}return o;}
export function cnk(n,k){if(n<k)return 0;if(k>n/2)k=n-k;let s=1,i=n,j=1;while(j<=k){s=s*i/j;i--;j++;}return s;}
export function pi(a,o,n){let x=0;for(let i=0;i<n;i++){let k=0;for(let j=i+1;j<n;j++)if(a[o+j]<a[o+i])k++;x+=k*FT[n-1-i];}return x;}
export function pir(a,o,n,b){let x=0;for(let i=0;i<n;i++){const v=a[o+i]-b;let k=0;for(let j=i+1;j<n;j++)if(a[o+j]-b<v)k++;x+=k*FT[n-1-i];}return x;}
export function pfi(x,n,o,off){const av=[0,1,2,3,4,5,6,7];let L=n;for(let i=0;i<n;i++){const f=FT[n-1-i],k=(x/f)|0;x%=f;o[off+i]=av[k];L--;for(let j=k;j<L;j++)av[j]=av[j+1];}}
export function rS(st){for(let i=0;i<8;i++){st[i]=i;st[8+i]=0;}for(let i=0;i<12;i++){st[16+i]=i;st[28+i]=0;}}
export function twS(st,t){rS(st);let s=0;for(let i=0;i<7;i++){st[8+i]=t%3;s+=st[8+i];t=(t/3)|0;}st[15]=(3-s%3)%3;}
export function flS(st,t){rS(st);let s=0;for(let i=0;i<11;i++){st[28+i]=t%2;s+=st[28+i];t=(t/2)|0;}st[39]=(2-s%2)%2;}
export function slS(st,r){rS(st);let m4=0;while(cnk(m4+1,4)<=r)m4++;r-=cnk(m4,4);let m3=0;while(cnk(m3+1,3)<=r)m3++;r-=cnk(m3,3);let m2=0;while(cnk(m2+1,2)<=r)m2++;r-=cnk(m2,2);const m1=r,p=[11-m4,11-m3,11-m2,11-m1];let k=0;for(let j=0;j<12;j++)if(j!==p[0]&&j!==p[1]&&j!==p[2]&&j!==p[3])st[16+j]=k++;for(let q=0;q<4;q++)st[16+p[q]]=8+q;}
export function cpS(st,x){rS(st);pfi(x,8,st,0);}
export function epS(st,x){rS(st);pfi(x,8,st,16);}
export function s2S(st,x){rS(st);const p=[0,0,0,0];pfi(x,4,p,0);for(let k=0;k<4;k++)st[24+k]=8+p[k];}
export function twG(st){let v=0;for(let i=0;i<7;i++)v+=st[8+i]*P3[i];return v;}
export function flG(st){let v=0;for(let i=0;i<11;i++)v+=st[28+i]*P2[i];return v;}
export function slG(st){const p=[];let n=0;for(let j=0;j<12;j++)if(st[16+j]>=8)p[n++]=j;return cnk(11-p[3],1)+cnk(11-p[2],2)+cnk(11-p[1],3)+cnk(11-p[0],4);}
export function cpG(st){return pi(st,0,8);}
export function ep8(st){return pir(st,16,8,0);}
export function s2G(st){return pir(st,24,4,8);}
export function fc(st){return[flG(st),slG(st),twG(st)];}
export function isS(st){for(let i=0;i<8;i++)if(st[i]!==i||st[8+i]!==0)return false;for(let i=0;i<12;i++)if(st[16+i]!==i||st[28+i]!==0)return false;return true;}

export const TM=new Uint16Array(2187*18),FM=new Uint16Array(2048*18),SM=new Uint16Array(495*18);
export const CPM=new Uint8Array(18*8),EPM=new Uint8Array(18*12);
export const CPMV=new Uint16Array(40320*10),EPMV=new Uint16Array(40320*10),S2MV=new Uint8Array(24*10);
function bmt(size,set,get,nc,out){const c=S0(),t=new Int32Array(40);for(let i=0;i<size;i++){set(c,i);for(let f=0;f<6;f++){for(let p=0;p<3;p++){cm(c,0,MC,f*3*40,t);c.set(t);out[i*nc+f*3+p]=get(c);}cm(c,0,MC,f*3*40,t);c.set(t);}}return out;}
export function initMove(){
  bmt(2187,twS,twG,18,TM);bmt(2048,flS,flG,18,FM);bmt(495,slS,slG,18,SM);
  for(let m=0;m<18;m++)for(let j=0;j<8;j++)CPM[m*8+j]=MC[m*40+j];
  for(let m=0;m<18;m++)for(let j=0;j<12;j++)EPM[m*12+j]=MC[m*40+16+j];
  let p=new Array(8),np=new Array(8);
  for(let x=0;x<40320;x++){pfi(x,8,p,0);for(let k=0;k<10;k++){const b=M2[k]*8;for(let j=0;j<8;j++)np[j]=p[CPM[b+j]];CPMV[x*10+k]=pi(np,0,8);}}
  for(let x=0;x<40320;x++){pfi(x,8,p,0);for(let k=0;k<10;k++){const b=M2[k]*12;for(let j=0;j<8;j++)np[j]=p[EPM[b+j]];EPMV[x*10+k]=pi(np,0,8);}}
  p=new Array(4);np=new Array(4);
  for(let x=0;x<24;x++){pfi(x,4,p,0);for(let k=0;k<10;k++){const b=M2[k]*12;for(let j=0;j<4;j++)np[j]=p[EPM[b+8+j]-8];S2MV[x*10+k]=pi(np,0,4);}}
}
export const SP=[];export const SD=new Int8Array(16);
export const FP=new Uint8Array(16*6),SMV=new Uint8Array(16*18),S1=new Uint8Array(18),S2=new Uint8Array(18);
export const CSP=new Uint8Array(16*8),ESP=new Uint8Array(16*12),ESF=new Uint8Array(16*12),PFB=new Uint8Array(16);
export const STW=new Uint16Array(16*2187);
export const COF=new Uint16Array(2048*495).fill(0xFFFF),SOF=new Uint8Array(2048*495);
export const RFL=new Uint16Array(64430),RSL=new Uint16Array(64430),SST=new Uint16Array(64430);
export let NCL=0;
export const SLP=new Uint8Array(495*4),SLM=new Uint16Array(495);
function slP(s){let r=s,m4=0;while(cnk(m4+1,4)<=r)m4++;r-=cnk(m4,4);let m3=0;while(cnk(m3+1,3)<=r)m3++;r-=cnk(m3,3);let m2=0;while(cnk(m2+1,2)<=r)m2++;r-=cnk(m2,2);const m1=r;return[11-m4,11-m3,11-m2,11-m1];}
for(let s=0;s<495;s++){const p=slP(s);for(let k=0;k<4;k++)SLP[s*4+k]=p[k];let m=0;for(let k=0;k<4;k++)m|=1<<p[k];SLM[s]=m;}
function cperm(a,b){const o=new Array(54);for(let i=0;i<54;i++)o[i]=a[b[i]];return o;}
export function stf(t,s){const co=[0,0,0,0,0,0,0,0];let x=t,sum=0;for(let i=0;i<7;i++){co[i]=x%3;sum+=co[i];x=(x/3)|0;}co[7]=(3-sum%3)%3;const nc=[0,0,0,0,0,0,0,0],b=s*8,neg=SD[s]===-1;for(let j=0;j<8;j++)nc[CSP[b+j]]=neg?(3-co[j])%3:co[j];let v=0;for(let i=0;i<7;i++)v+=nc[i]*P3[i];return v;}
export function cpf(fl,sl,s){const b=s*12;let s11=0;for(let j=0;j<11;j++)s11+=(fl>>j)&1;const eo11=s11&1,pb=sl*4,sm=SLM[sl],fb=PFB[s]?0:1;let fl2=0;for(let j=0;j<12;j++){const ob=j<11?((fl>>j)&1):eo11,bit=ob^ESF[b+j]^(((sm>>j)&1)?fb:0),pj=ESP[b+j];if(pj<11)fl2|=bit<<pj;}
let a0=ESP[b+SLP[pb]],a1=ESP[b+SLP[pb+1]],a2=ESP[b+SLP[pb+2]],a3=ESP[b+SLP[pb+3]],t;
if(a0>a1){t=a0;a0=a1;a1=t;}if(a2>a3){t=a2;a2=a3;a3=t;}if(a0>a2){t=a0;a0=a2;a2=t;}if(a1>a3){t=a1;a1=a3;a3=t;}if(a1>a2){t=a1;a1=a2;a2=t;}
const m1=11-a3,m2=11-a2,m3=11-a1,m4=11-a0;return[fl2,cnk(m1,1)+cnk(m2,2)+cnk(m3,3)+cnk(m4,4)];}
export function initSym(){
  const dec=s=>{const o=new Uint8Array(54);for(let i=0;i<54;i++)o[i]=s.charCodeAt(i)-33;return o;};
  const gens=[[dec(GU),1],[dec(GF),1],[dec(GL),-1]];
  const key=p=>p.join(',');
  const seen=new Map(),id=[...Array(54).keys()];
  seen.set(key(id),{p:id,d:1});SP.push(id);SD[0]=1;
  const q=[id];
  while(q.length){const cur=q.pop(),cd=seen.get(key(cur)).d;
    for(const[g,gd]of gens)for(const nx of[cperm(cur,g),cperm(g,cur)]){const k=key(nx);
      if(!seen.has(k)){seen.set(k,{p:nx,d:cd*gd});SP.push(nx);SD[SP.length-1]=cd*gd;q.push(nx);}}}
  if(SP.length!==16)throw new Error('D4h closure != 16');
  for(let s=0;s<16;s++)for(let f=0;f<6;f++)FP[s*6+f]=(SP[s][9*f+4]/9)|0;
  for(let s=0;s<16;s++)for(let m=0;m<18;m++){const f=(m/3)|0,p=m%3;SMV[s*18+m]=FP[s*6+f]*3+(SD[s]===1?p:(p===1?1:2-p));}
  for(let m=0;m<18;m++){const f=(m/3)|0,p=m%3;S1[m]=FS[f]*3+p;}
  for(let m=0;m<18;m++)S2[m]=S1[S1[m]];
  const cAt=new Array(54).fill(-1),eAt=new Array(54).fill(-1),eSl=new Array(54).fill(0);
  for(let j=0;j<8;j++)for(let k=0;k<3;k++)cAt[cf(j,k)]=j;
  for(let j=0;j<12;j++){eAt[ef(j,0)]=j;eSl[ef(j,0)]=0;eAt[ef(j,1)]=j;eSl[ef(j,1)]=1;}
  for(let s=0;s<16;s++){for(let j=0;j<12;j++){const p0=SP[s][ef(j,0)];ESP[s*12+j]=eAt[p0];ESF[s*12+j]=eSl[p0];}
    for(let j=0;j<8;j++)CSP[s*8+j]=cAt[SP[s][cf(j,0)]];}
  for(let s=0;s<16;s++)PFB[s]=(FP[s*6+2]===2||FP[s*6+2]===5)?1:0;
  for(let s=0;s<16;s++)for(let t=0;t<2187;t++)STW[s*2187+t]=stf(t,s);
  const iv=new Array(16).fill(0);
  for(let s=0;s<16;s++)for(let t=0;t<16;t++){const c=cperm(SP[t],SP[s]);let ok=true;for(let i=0;i<54;i++)if(c[i]!==i){ok=false;break;}if(ok)iv[s]=t;}
  let count=0;
  for(let fl=0;fl<2048;fl++)for(let sl=0;sl<495;sl++){const idx=fl*495+sl;
    if(COF[idx]!==0xFFFF)continue;
    if(count>=64430)throw new Error('class count exceeds 64430');
    RFL[count]=fl;RSL[count]=sl;COF[idx]=count;SOF[idx]=0;
    for(let s=0;s<16;s++){const pr=cpf(fl,sl,s);
      if(pr[0]===fl&&pr[1]===sl)SST[count]|=1<<s;
      const idx1=pr[0]*495+pr[1];
      if(COF[idx1]===0xFFFF){COF[idx1]=count;SOF[idx1]=iv[s];}}
    count++;}
  NCL=count;return count;
}
export function clsOf(fl,sl){const i=fl*495+sl;return[COF[i],SOF[i]];}
export function bigH(fl,sl,tw){const i=fl*495+sl,c=COF[i];return bg(c*2187+STW[SOF[i]*2187+tw]);}
export function bg(ix){const b=BIG[ix>>1];return(b>>((ix&1)<<2))&15;}

export const BIG=new Uint8Array(70454205);
const TP=new Uint16Array(16*18*2187);
export let BH=null;
export function initBig(){
  for(let s=0;s<16;s++)for(let m=0;m<18;m++){const d=(s*18+m)*2187,b=s*2187;for(let t=0;t<2187;t++)TP[d+t]=STW[b+TM[t*18+m]];}
  BIG.fill(0xFF);BH=new Array(13).fill(0);
  const Q=new Int32Array(9000000),TMP=new Int32Array(8000000),CNT=new Uint32Array(64430),OFF=new Uint32Array(64431),CUR=new Uint32Array(64430),CMC=new Int32Array(18),CMS=new Int32Array(18);
  BIG[0]=0xF0;BH[0]=1;Q[0]=0;let tail=1,ls=0,le=1;
  for(let d=0;d<=8;d++){const enq=d<8,nd=d+1;
    CNT.fill(0);
    for(let i=ls;i<le;i++)CNT[(Q[i]/2187)|0]++;
    OFF[0]=0;for(let c=0;c<64430;c++)OFF[c+1]=OFF[c]+CNT[c];
    for(let c=0;c<64430;c++)CUR[c]=OFF[c];
    for(let i=ls;i<le;i++){const cls=(Q[i]/2187)|0;TMP[CUR[cls]++]=Q[i];}
    for(let c=0;c<64430;c++){const ss=OFF[c],se=OFF[c+1];if(ss===se)continue;
      const f0=RFL[c],s0=RSL[c];
      for(let m=0;m<18;m++){const f1=FM[f0*18+m],s1=SM[s0*18+m],i1=f1*495+s1;CMC[m]=COF[i1];CMS[m]=SOF[i1];}
      for(let m=0;m<18;m++){const c1=CMC[m],sym=CMS[m],c1b=c1*2187,pm=(sym*18+m)*2187;
        for(let k=ss;k<se;k++){const t=TMP[k]-c*2187,t2=TP[pm+t],ni=c1b+t2,by=ni>>1,sh=(ni&1)<<2,bv=BIG[by];
          if(((bv>>sh)&15)!==15)continue;
          BIG[by]=(bv&(0xF0>>sh))|(nd<<sh);BH[nd]++;
          if(enq)Q[tail++]=ni;
          const stab=SST[c1];
          if(stab!==1)for(let s=1;s<16;s++){if(!((stab>>s)&1))continue;
            const t3=STW[s*2187+t2],ni2=c1b+t3,by2=ni2>>1,sh2=(ni2&1)<<2,bv2=BIG[by2];
            if(((bv2>>sh2)&15)!==15)continue;
            BIG[by2]=(bv2&(0xF0>>sh2))|(nd<<sh2);BH[nd]++;
            if(enq)Q[tail++]=ni2;}}}}
    ls=le;le=tail;}
  const lut=new Uint8Array(256);
  for(let b=0;b<256;b++){const lo=b&15,hi=b>>4;lut[b]=((hi===15?10:hi)<<4)|(lo===15?10:lo);}
  for(let i=0;i<BIG.length;i++)BIG[i]=lut[BIG[i]];
  let sum=0;for(let d=0;d<=9;d++)sum+=BH[d];BH[10]=140908410-sum;
  return BH.slice();
}
export const M6A=new Uint32Array(524288),M6B=new Uint16Array(524288),M6D=new Uint8Array(524288),M6P=new Int32Array(524288),M6M=new Uint8Array(524288);
export let M6C=null,M6T=0;
function m6h(a,b){let h=(Math.imul(a,2654435761)^Math.imul(b,40503))|0;h^=h>>>16;return h&524287;}
function m6gi(a,b,d,p,m){let s=m6h(a,b);while(M6A[s]!==0){if(M6A[s]===a&&M6B[s]===b)return[s,false];s=(s+1)&524287;}M6A[s]=a;M6B[s]=b;M6D[s]=d;M6P[s]=p;M6M[s]=m;return[s,true];}
function m6f(a,b){let s=m6h(a,b);while(M6A[s]!==0){if(M6A[s]===a&&M6B[s]===b)return s;s=(s+1)&524287;}return -1;}
export function initM6(){
  M6C=[0,0,0,0,0,0,0];M6T=0;
  const q=new Int32Array(200000),r=m6gi(32,0,0,-1,255);
  q[0]=r[0];let h=0,t=1;M6C[0]=1;M6T=1;
  for(let d=0;d<6;d++){const le=t;
    while(h<le){const s=q[h++],ka=M6A[s],kb=M6B[s],cp=(ka>>5)-1,s2=ka&31,ep8=kb;
      for(let k=0;k<10;k++){const cp2=CPMV[cp*10+k],ep2=EPMV[ep8*10+k],s22=S2MV[s2*10+k],ka2=((cp2+1)<<5)|s22;
        const r2=m6gi(ka2,ep2,d+1,s,k);
        if(r2[1]){q[t++]=r2[0];M6C[d+1]++;M6T++;}}}}
  return M6C.slice();
}
export function m6solve(cp,s2,ep8){
  const ka=((cp+1)<<5)|s2;let s=m6f(ka,ep8);
  if(s<0)return null;
  const mv=[];while(M6P[s]>=0){mv.push(M2[M6M[s]]);s=M6P[s];}
  const out=new Array(mv.length);
  for(let i=0;i<mv.length;i++){const m=mv[i],p=m%3;out[i]=p===1?m:(p===0?m+2:m-2);}
  return out;
}

// ---- Phase-2 pruning tables (h2) + true MITM-6 solver: solveG1 ----
// Ported from build-v4 Stage 3 (tables.mjs). cpSlice2/epSlice2 are the
// EXACT G1 distances of the (cp,slice2)/(ep8,slice2) pairs, built at runtime
// by BFS over the 10 G1 moves. h2 = max(cpSlice2, epSlice2) is admissible
// and rejects >90-99% of G1 hits in O(1) before any hash probe. With
// MITM-6 (d2<=6) and a k-move Phase-2 IDA* (k=d2-6), solveG1 covers
// d2=0..12. This is what makes Pass 1 strong: the MITM-6-only probe
// leaves first bests at 25 (v5 Sim 1); their first hits are at d2=10-11.
export const CP2=new Uint8Array(40320*24),EP2=new Uint8Array(40320*24);
export let P2STAT=null;
function bfsPair(moveA,moveB){
  const size=40320*24,table=new Uint8Array(size).fill(255),q=new Int32Array(size);
  table[0]=0;q[0]=0;let head=0,tail=1,unreachable=0,maxD=0;
  while(head<tail){
    const idx=q[head++],a=(idx/24)|0,b=idx%24,d=table[idx]+1;
    if(d>maxD)maxD=d;
    for(let k=0;k<10;k++){const idx2=moveA[a*10+k]*24+moveB[b*10+k];if(table[idx2]===255){table[idx2]=d;q[tail++]=idx2;}}
  }
  for(let i=0;i<size;i++)if(table[i]===255)unreachable++;
  return{table,unreachable,maxD,reached:tail};
}
export function initP2(){
  const r1=bfsPair(CPMV,S2MV);CP2.set(r1.table);
  const r2=bfsPair(EPMV,S2MV);EP2.set(r2.table);
  P2STAT={cpUnreachable:r1.unreachable,cpMaxD:r1.maxD,cpReached:r1.reached,epUnreachable:r2.unreachable,epMaxD:r2.maxD,epReached:r2.reached};
  return P2STAT;
}
export function h2(cp,ep8,s2){return Math.max(CP2[cp*24+s2],EP2[ep8*24+s2]);}
// G1 accounting: G1N = raw solveG1 nodes (h2 evals + MITM probes + DFS
// nodes, for reporting); G1D = DFS nodes only; G1W = WORK cost
// (O(1) nodes x1, DFS nodes xW_G1DFS); G1A = aborted on the work cap.
export let G1N=0,G1D=0,G1W=0,G1A=false;
export function solveG1(cp,ep8,s2,maxD2,workCap){
  G1N=0;G1D=0;G1W=0;G1A=false;
  const h=h2(cp,ep8,s2);G1N++;G1W++;
  if(h>maxD2)return null;
  if(h<=6){
    const M=m6solve(cp,s2,ep8);G1N++;G1W++;
    if(M!==null&&M.length<=maxD2)return M;
    // CRITICAL MISS FALLTHROUGH (v4): MITM-6 missed, so true d2>=7 even
    // though h2<=6. Do NOT return here — continue to the IDA* loop.
  }
  if(maxD2<7)return null;
  const lo=h>7?h:7,hi=maxD2<12?maxD2:12;
  for(let d2=lo;d2<=hi;d2++){
    const M=dfsG1(cp,ep8,s2,d2-6,workCap);
    if(M!==null)return M;
    if(G1A)return null;
  }
  return null;
}
function dfsG1(cp,ep8,s2,k,workCap){
  if(k===0){G1N++;G1W++;const M=m6solve(cp,s2,ep8);return M===null?null:M;}
  return dfsG1Rec(cp,ep8,s2,k,-1,workCap);
}
function dfsG1Rec(cp,ep8,s2,togo,prevFace,workCap){
  if(G1A)return null;
  if(togo===0){G1N++;G1W++;const M=m6solve(cp,s2,ep8);return M===null?null:M;}
  for(let k=0;k<10;k++){
    const m=M2[k],f=MF[m];
    if(f===prevFace)continue;
    const cp1=CPMV[cp*10+k],ep1=EPMV[ep8*10+k],s21=S2MV[s2*10+k];
    G1N++;G1D++;G1W+=W_G1DFS;
    if(G1W>workCap){G1A=true;return null;}
    const h2c=h2(cp1,ep1,s21);
    if(h2c>(togo-1)+6)continue;
    const r=dfsG1Rec(cp1,ep1,s21,togo-1,f,workCap);
    if(r!==null)return[m,...r];
  }
  return null;
}
export function initAll(){initMove();initSym();initBig();initM6();initP2();}

// ---- GLOBAL NODE BUDGET (Aris's design, as corrected 30 Nov ~17:05 WIB) ----
// ONE shared counter WORK_USED, in WORK units, used by ALL passes.
// Unit = 1 sandwich node (~125 ns at the ~8M nodes/s sandwich rate).
// INTEGER weights only (competition.yaml l.51: the two executions must
// match byte for byte — no float accumulation anywhere in budget
// arithmetic): W_SW=1 (sandwich B/A enumeration + MITM-6 probes),
// W_G1DFS=3 (solveG1 Phase-2 DFS node: 3 table lookups + recursion),
// W_IDA=27 (3-axis IDA* node: 8M/s / 0.3M/s = 26.7, rounded to 27).
// Calibration: v4 Pass 1 61.6M raw nodes / 10.8 s (~5.7M/s blended);
// v5 Pass 1 71M / 19.8 s (~3.6M/s); v5 (14,5) ~8.8M/s; IDA* 0.35-0.66M/s.
// WALL INCLUDES INIT (competition.yaml l.49: the 60 s wall covers the
// whole set INCLUDING table building). Init is measured once on the VM
// (see V6-BUILD-REPORT.md; ~5-6 s with the h2 tables) and the WORK
// budget is computed from the REMAINDER: WORK_TOTAL=400M units bounds
// the search at ~50 s VM at 8M/s and ~111 s VM at the slowest blended
// 3.6M/s; init + search stays under the ~120 s VM worst-case target
// (~40 s server at 2-3x). Every cutoff is a node count; no clock
// anywhere in this file.
export const W_SW=1,W_G1DFS=3,W_IDA=27;
export let WORK_USED=0;
export let WORK_TOTAL=200000000;
export function resetWork(){WORK_USED=0;}
export function workLeft(){return WORK_TOTAL-WORK_USED;}
// Phase budgets (WORK units). Each phase draws from the REMAINDER of the
// total, never from a per-cube cap; hard cubes are served round-robin.
export const P1_MIN=1000000;          // guaranteed minimum, per cube (Phase 0)
export const P1_MAIN_CEIL=90000000;   // Phase 1 total ceiling (~72M actual)
export const P1_PER_CUBE=5000000;     // per-cube slice of Phase 1 (>=17 cubes)
export const P1_MIN_SHARE=1000000;    // minimal share for bestLen<=16 cubes
export const P1_EXTRA=10000000;       // extra slice if bestLen>=19
export const P1B_CEIL=90000000;       // (14,5)/(14,4) ceiling (~80M actual: v=0,1 burn ~30M each before RL v=2 finds)
export const C145=15000000,C144=10000000; // per-variant caps (proven harvester)
export const D14C=150000,D14W=21600000;   // d=14: raw cap, WORK pool (800k x27)
export const D15C=1500000,D15C_HI=100000; // d=15: full cap (==16), token probe (>=17)
export const D15W=135000000;               // d=15 WORK pool (5M raw x27)
export const D16C=1500000,D16W=40000000;  // d=16: raw cap, WORK pool (1.48M x27, backup)
export const DEEPB=2500000;           // deep fallback (WORK)
export let D17_KEEP=false; // D17N=0 probe verdict (30 Nov): d=17 improved 0/50 cubes, sol arrays identical 50/50 — backup dropped, pool unused
export const G1_CALL_CAP=2048; // per-call solveG1 raw-node cap (v4 Step 2B)
// Phase ceilings (WORK units) — each phase draws from the REMAINDER of
// WORK_TOTAL, so the sum of the ceilings must stay under it. Sum:
// 10M (Phase 0) + 90M (Phase 1) + 90M (Phase 1B) + 21.6M (d=14)
// + 135M (d=15) + 40M (d=16) + 10.8M (d=17) + 2.5M (deep) = 399.9M.
export const D17W=10800000; // d=17 WORK pool (400k raw x27), backup only

// ---- Job lists (v4-proven Pass 1 shape, unchanged) ----
export function p1j(){const j=[];for(let s=0;s<=8;s++)for(let b=0;b<=((s/2)|0);b++)for(let v=0;v<6;v++){if(s-b===b&&v>=3)continue;j.push([s,b,v,12]);}return j;}
export function p2j(){const j=[];for(let b=0;b<=4;b++)for(let v=0;v<6;v++)j.push([9,b,v,12]);for(let b=0;b<=5;b++)for(let v=0;v<6;v++)j.push([10,b,v,12]);for(let b=0;b<=5;b++)for(let v=0;v<6;v++)j.push([11,b,v,12]);for(const[bb,aa]of[[4,8],[5,7],[3,9],[6,6],[2,10],[0,12],[1,11]])for(let v=0;v<6;v++){if(aa===bb&&v>=3)continue;j.push([12,bb,v,12]);}for(const[bb,aa]of[[5,8],[4,9],[6,7]])for(let v=0;v<6;v++)j.push([13,bb,v,12]);return j;}
export function pdj(){const j=[];for(let b=0;b<=1;b++)for(let v=0;v<6;v++)j.push([12,b,v,12]);for(const b of[4,5,6])for(let v=0;v<6;v++)j.push([13,b,v,12]);return j;}
export const BE={exhausted:true};

// ---- SW: G1-Sandwich (WORK version) ----
// Same search as v5, but every node is charged to the shared WORK_USED
// counter (W_SW=1 per B/A node; solveG1 charges its own G1W) and every
// job limit is an absolute WORK_USED threshold. probeG1 is v4's logic:
// maxD2O1 (O(1) MITM-6, tie ply allowed) + maxD2IDA (solveG1, one ply
// stricter once a best exists except on cheap splits) + tie-ply probe.
export class SW{
  constructor(st){
    this.cube=st;
    const ci=inv(st);
    this.roots=[];
    for(let k=0;k<3;k++)this.roots.push(apS(st,k));
    for(let k=0;k<3;k++)this.roots.push(apS(ci,k));
    this.stack=[];for(let d=0;d<8;d++)this.stack.push(new Int32Array(40));
    this.bSt=new Int32Array(8);this.pA=new Int32Array(16);
    this.cpS=new Int32Array(8);this.epS=new Int32Array(12);this.cpT=new Int32Array(8);this.epT=new Int32Array(12);
    this.best=null;this.bestLen=25;this.jobLimit=Infinity;this.jobMaxA=32;this.jobD2Cap=12;
    this.done=new Set();this.bestSplit=null;
    this.stats={bN:0,pG:0,pH:0,gN:0,cand:0,candBad:0,o1:0,p2:0,tie:0,g1n:0};
  }
  runPass(workBudget,jobs){
    const start=WORK_USED;let rem=workBudget,jl=jobs.length,comp=0;
    for(let ji=0;ji<jobs.length;ji++){
      if(rem<=0)break;
      const[s,b,v,d2]=jobs[ji],key=s+','+b+','+v;
      if(this.done.has(key)){jl--;continue;}
      if(this.bestLen<=14)break;
      const cap=Math.max(1000,Math.floor(rem/Math.min(jl,6)));
      const js=WORK_USED;this.jobLimit=js+cap;
      let done=false;
      try{done=this.runJob(s,b,v,d2);}catch(e){if(e!==BE)throw e;done=false;}
      rem-=WORK_USED-js;jl--;
      if(done){this.done.add(key);comp++;}
      if(this.bestLen<=14)break;
    }
    return{work:WORK_USED-start,bestLen:this.bestLen,moves:this.best===null?[]:this.best.slice(),completed:comp};
  }
  jobCap(s,b,v,capWORK){
    const js=WORK_USED;this.jobLimit=js+capWORK;
    try{this.runJob(s,b,v,12);}catch(e){if(e!==BE)throw e;}
    return WORK_USED-js;
  }
  runDeep(workBudget){
    if(this.best!==null)return true;
    const ss=WORK_USED;this.jobLimit=ss+workBudget;
    try{for(const[s,b,v,d2]of pdj()){if(this.best!==null)break;this.runJob(s,b,v,d2);if(WORK_USED>=this.jobLimit)break;}}catch(e){if(e!==BE)throw e;}
    return this.best!==null;
  }
  runJob(s,b,v,d2Cap=12){
    const a=s-b;if(a<0)return true;if(a===b&&v>=3)return true;
    this.jobD2Cap=d2Cap;this.jobMaxA=(b===0)?2048:32;
    this.stack[0].set(this.roots[v]);
    this.enumB(0,b,a,v);
    return true;
  }
  enumB(depth,b,a,variant){
    if(WORK_USED>=this.jobLimit)throw BE;
    const X=this.stack[depth];
    if(depth===b){
      const[fl,sl,tw]=fc(X);
      if(bigH(fl,sl,tw)>a)return;
      const As=this.idaStarK(fl,sl,tw,a,this.jobMaxA);
      for(let i=0;i<As.length;i++){
        this.probeG1(X,As[i],a,b,variant);
        if(this.bestLen<=14)return;
        if(WORK_USED>=this.jobLimit)throw BE;
      }
      return;
    }
    const prevFace=depth===0?-1:((this.bSt[depth-1]/3)|0);
    const finalDepth=depth+1===b;
    for(let m=0;m<18;m++){
      if(finalDepth&&P2M[m])continue;
      if(prevFace>=0&&((m/3)|0)===prevFace)continue;
      WORK_USED++;this.stats.bN++;
      if(WORK_USED>=this.jobLimit)throw BE;
      cm(MC,m*40,X,0,this.stack[depth+1]);
      this.bSt[depth]=m;
      this.enumB(depth+1,b,a,variant);
    }
  }
  idaStarK(fl,sl,tw,a,maxA){
    this.aList=[];this.aTarget=a;
    this.dfsA(fl,sl,tw,a,-1,0,maxA);
    return this.aList;
  }
  dfsA(fl,sl,tw,rem,prevFace,depth,maxA){
    if(this.aList.length>=maxA)return;
    if(WORK_USED>=this.jobLimit)throw BE;
    if(rem===0){if(fl===0&&sl===0&&tw===0)this.aList.push(Array.from(this.pA.subarray(0,this.aTarget)));return;}
    if(bigH(fl,sl,tw)>rem)return;
    const leaf=rem===1;
    for(let m=0;m<18;m++){
      if(this.aList.length>=maxA)return;
      const f=(m/3)|0;
      if(f===prevFace)continue;
      if(leaf&&P2M[m])continue;
      WORK_USED++;
      const fl1=FM[fl*18+m],sl1=SM[sl*18+m],tw1=TM[tw*18+m];
      this.pA[depth]=m;
      this.dfsA(fl1,sl1,tw1,rem-1,f,depth+1,maxA);
    }
  }
  probeG1(X,A,a,b,variant){
    const cp=this.cpS,ep=this.epS,cpT=this.cpT,epT=this.epT;
    for(let j=0;j<8;j++)cp[j]=X[j];
    for(let j=0;j<12;j++)ep[j]=X[16+j];
    for(let i=0;i<A.length;i++){const base=A[i]*40;
      for(let j=0;j<8;j++)cpT[j]=cp[MC[base+j]];
      for(let j=0;j<12;j++)epT[j]=ep[MC[base+16+j]];
      cp.set(cpT);ep.set(epT);}
    const cpIdx=pi(cp,0,8),ep8=pir(ep,0,8,0),s2=pir(ep,8,4,8);
    const sumAB=a+b;
    const maxD2O1=Math.min(this.jobD2Cap,this.bestLen-sumAB);
    const maxD2IDA=this.best===null?maxD2O1:Math.min(this.jobD2Cap,sumAB<=9?this.bestLen-sumAB:this.bestLen-1-sumAB);
    if(maxD2O1<0)return;
    const workCap=maxD2IDA>=7?Math.min(6144,Math.max(0,this.jobLimit-WORK_USED)):Infinity;
    let M=solveG1(cpIdx,ep8,s2,maxD2IDA,workCap);
    WORK_USED+=G1W;this.stats.gN+=G1W;this.stats.g1n+=G1N;this.stats.pG++;
    if(maxD2IDA>=7)this.stats.p2++;else this.stats.o1++;
    if(M===null&&maxD2O1>maxD2IDA&&maxD2O1<=6){
      M=solveG1(cpIdx,ep8,s2,maxD2O1,Infinity);
      WORK_USED+=G1W;this.stats.gN+=G1W;this.stats.g1n+=G1N;this.stats.pG++;this.stats.o1++;this.stats.tie++;
    }
    if(M===null)return;
    this.stats.pH++;
    this.considerCandidate(A,M,a,b,variant);
  }
  considerCandidate(A,M,a,b,variant){
    const Wv=new Array(A.length+M.length+b);
    let p=0;
    for(let i=0;i<A.length;i++)Wv[p++]=A[i];
    for(let i=0;i<M.length;i++)Wv[p++]=M[i];
    for(let i=b-1;i>=0;i--)Wv[p++]=this.bSt[i];
    let W=sm(Wv);
    this.stats.cand++;
    const axis=variant%3;
    if(axis===1)W=W.map(m=>S2[m]);
    else if(axis===2)W=W.map(m=>S1[m]);
    if(variant>=3)W=W.slice().reverse().map(m=>iv(m));
    const test=this.cube.slice(),tmp=new Int32Array(40);
    for(let i=0;i<W.length;i++){cm(test,0,MC,W[i]*40,tmp);test.set(tmp);}
    if(!isS(test)){this.stats.candBad++;return;}
    if(W.length<this.bestLen){
      this.best=W;this.bestLen=W.length;
      this.bestSplit={sumAB:a+b,a,b,d2:M.length,variant,len:W.length};
    }
  }
}

const NX1=[];const NX1L=new Int32Array(7);
for(let last=0;last<7;last++){const arr=[];for(let face=0;face<6;face++){if(last!==6){if(face===last)continue;if(last===3&&face===0)continue;if(last===4&&face===1)continue;if(last===5&&face===2)continue;}for(let p=0;p<3;p++)arr.push(face*3+p);}NX1.push(new Uint8Array(arr));NX1L[last]=arr.length;}
const MAXD=18;
export class IDA{
  constructor(){
    this.FL=new Uint16Array(MAXD*3);this.SL=new Uint16Array(MAXD*3);this.TW=new Uint16Array(MAXD*3);
    this.CP=new Uint8Array(MAXD*8);this.EP=new Uint8Array(MAXD*12);
    this.path=new Uint8Array(MAXD);
    this.spent=0;this.limit=0;this.exhausted=false;this.found=false;this.foundLen=-1;this.firstMove=-1;
    this.svM=new Uint8Array(MAXD*18);this.svH=new Uint8Array(MAXD*18);
    this.svC=new Uint16Array(MAXD*18*9);this.svO=new Uint8Array(MAXD*18);this.svCnt=new Int32Array(13);
  }
  setRoot(st){
    const f0=fc(st),f1=fc(apS(st,1)),f2=fc(apS(st,2));
    this.FL[0]=f0[0];this.SL[0]=f0[1];this.TW[0]=f0[2];
    this.FL[1]=f1[0];this.SL[1]=f1[1];this.TW[1]=f1[2];
    this.FL[2]=f2[0];this.SL[2]=f2[1];this.TW[2]=f2[2];
    for(let j=0;j<8;j++)this.CP[j]=st[j];
    for(let j=0;j<12;j++)this.EP[j]=st[16+j];
    this.spent=0;this.exhausted=false;this.found=false;this.foundLen=-1;
  }
  rootH(){return Math.max(bigH(this.FL[0],this.SL[0],this.TW[0]),bigH(this.FL[1],this.SL[1],this.TW[1]),bigH(this.FL[2],this.SL[2],this.TW[2]));}
  isSAt(d){
    if(this.FL[d*3]!==0||this.SL[d*3]!==0||this.TW[d*3]!==0)return false;
    const cb=d*8,eb=d*12;
    for(let j=0;j<8;j++)if(this.CP[cb+j]!==j)return false;
    for(let j=0;j<12;j++)if(this.EP[eb+j]!==j)return false;
    return true;
  }
  dfs(d,last,togo){
    this.spent++;
    if(this.spent>=this.limit){this.exhausted=true;return false;}
    if(this.isSAt(d)){this.found=true;this.foundLen=d;return true;}
    if(togo===0)return false;
    const rem=togo-1;
    const b0=d*3;
    const fl0=this.FL[b0],sl0=this.SL[b0],tw0=this.TW[b0];
    const fl1=this.FL[b0+1],sl1=this.SL[b0+1],tw1=this.TW[b0+1];
    const fl2=this.FL[b0+2],sl2=this.SL[b0+2],tw2=this.TW[b0+2];
    const moves=NX1[last],nM=NX1L[last];
    let ns=0;
    const svB=d*18,svCB=d*18*9;
    for(let i=0;i<nM;i++){
      const m=moves[i];
      if(d===0&&this.firstMove>=0&&m!==this.firstMove)continue;
      const cfl0=FM[fl0*18+m],csl0=SM[sl0*18+m],ctw0=TM[tw0*18+m];
      const i0=cfl0*495+csl0,c0=COF[i0]*2187+STW[SOF[i0]*2187+ctw0],h0=bg(c0);
      if(h0>rem)continue;
      const m1=S1[m];
      const cfl1=FM[fl1*18+m1],csl1=SM[sl1*18+m1],ctw1=TM[tw1*18+m1];
      const i1=cfl1*495+csl1,c1=COF[i1]*2187+STW[SOF[i1]*2187+ctw1],h1=bg(c1);
      if(h1>rem)continue;
      const m2=S2[m];
      const cfl2=FM[fl2*18+m2],csl2=SM[sl2*18+m2],ctw2=TM[tw2*18+m2];
      const i2=cfl2*495+csl2,c2=COF[i2]*2187+STW[SOF[i2]*2187+ctw2],h2=bg(c2);
      if(h2>rem)continue;
      const h=h0>h1?(h0>h2?h0:h2):(h1>h2?h1:h2);
      this.svM[svB+ns]=m;this.svH[svB+ns]=h;
      const sb=svCB+ns*9;
      this.svC[sb]=cfl0;this.svC[sb+1]=csl0;this.svC[sb+2]=ctw0;
      this.svC[sb+3]=cfl1;this.svC[sb+4]=csl1;this.svC[sb+5]=ctw1;
      this.svC[sb+6]=cfl2;this.svC[sb+7]=csl2;this.svC[sb+8]=ctw2;
      ns++;
    }
    if(ns===0)return false;
    const order=this.svO,cnt=this.svCnt,ordB=d*18;
    for(let h=0;h<=12;h++)cnt[h]=0;
    for(let i=0;i<ns;i++)cnt[this.svH[svB+i]]++;
    let pos=0;
    for(let h=0;h<=12;h++){const c=cnt[h];cnt[h]=pos;pos+=c;}
    for(let i=0;i<ns;i++)order[ordB+cnt[this.svH[svB+i]]++]=i;
    const cb=d*8,eb=d*12,cb1=(d+1)*8,eb1=(d+1)*12,fb1=(d+1)*3;
    for(let si=0;si<ns;si++){
      const s=order[ordB+si],m=this.svM[svB+s],sb=svCB+s*9;
      this.FL[fb1]=this.svC[sb];this.SL[fb1]=this.svC[sb+1];this.TW[fb1]=this.svC[sb+2];
      this.FL[fb1+1]=this.svC[sb+3];this.SL[fb1+1]=this.svC[sb+4];this.TW[fb1+1]=this.svC[sb+5];
      this.FL[fb1+2]=this.svC[sb+6];this.SL[fb1+2]=this.svC[sb+7];this.TW[fb1+2]=this.svC[sb+8];
      const mb=m*8,me=m*12;
      for(let j=0;j<8;j++)this.CP[cb1+j]=this.CP[cb+CPM[mb+j]];
      for(let j=0;j<12;j++)this.EP[eb1+j]=this.EP[eb+EPM[me+j]];
      this.path[d]=m;
      if(this.dfs(d+1,MF[m],togo-1))return true;
      if(this.exhausted)return false;
    }
    return false;
  }
  solveBound(st,bound,nodeLimit,firstMove=-1){
    this.setRoot(st);
    this.limit=nodeLimit;this.firstMove=firstMove;
    this.dfs(0,6,bound);
    this.firstMove=-1;
    return{found:this.found,moves:this.found?Array.from(this.path.slice(0,this.foundLen)):null,nodes:this.spent,exhausted:this.exhausted,foundLen:this.foundLen};
  }
}
import{join}from'node:path';
const I=process.env.MAKEFUN_INPUT_DIR??'/input';
const O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
// ---- Driver: WORK phase schedule ----
// SCORE / PAR PRIORITIZATION (correction 5, 30 Nov ~17:05 WIB):
// score = 200 + 800*min(1, par/moves)^2, par = scramble-2 (14..16); a
// solution below par adds NO points, and par is unknown to the solver.
// So every harvester phase serves cubes in bestLen-DESCENDING order:
// 17-18 first (certainly above par — every move saved is real score),
// cubes already at bestLen<=16 get only a minimal share (likely at/near
// par, improvement chance per node small). In Phase 1 the <=16 share is
// P1_MIN_SHARE (1M WORK) vs P1_PER_CUBE (5M); in the IDA* sweeps the
// <=16 cubes are served last and d=16/d=17 exclude them entirely.
// ONE DEVIATION, documented: the d=15 sweep's target is a 15-move
// solution, so a bestLen==16 cube (drop 1 move) is its BEST candidate
// and the proven i004 16->15 harvest (1,162,144 nodes) lives there,
// while a 17-18 cube reaching 15 must drop 2-3 moves (rare — the
// (14,5)/d=16 harvesters already took the likely ones). So d=15 keeps
// DESCENDING order (17s served first) but with a two-tier cap: the >=17
// cubes get a cheap token probe (D15C_HI=100k raw) and the ==16 cubes
// get the full cap (D15C=1.5M raw). A literal "minimal share to <=16"
// (17s full cap first) would starve i004: 5x1.5M=7.5M > the 5M pool,
// score 843,270 -> ~834,831. If Aris wants the literal reading, the
// i004 harvest is the price; flagging it here for his call.
// IDA* nodes are charged to WORK by the driver at W_IDA=27 per node
// (out.nodes*27, integer); each call's raw limit is floor(remaining
// WORK/27), so the global WORK budget is never exceeded. All budget
// arithmetic is integer; no floats anywhere in this schedule.
export function main(){
  initAll();
  const ids=readdirSync(I).sort();
  const res=[];
  for(const id of ids){
    let r={sw:null,st:null,moves:[],bestLen:25,nodes:0};
    try{
      const fl=readFileSync(join(I,id,'cube.txt'),'utf8').trim();
      const st=ff(Array.from(fl,ch=>ch.charCodeAt(0)));
      if(st===null)throw new Error(id);
      r={sw:new SW(st),st,moves:[],bestLen:25,nodes:0};
    }catch(e){}
    res.push(r);
  }
  solveBatch(ids,res);
  for(let i=0;i<ids.length;i++){
    mkdirSync(join(O,ids[i]),{recursive:true});
    writeFileSync(join(O,ids[i],'solution.txt'),res[i].moves.map(mn).join(' ')+'\n');
  }
  return res;
}
// The WORK phase schedule, shared by main() and the synth-50 bench
// (bench-synth50.mjs calls solveBatch per batch after resetWork()).
// ids: index labels; res: [{sw,st,moves,bestLen,nodes}] — mutated in place.
// Pre-d17 bestLens of the most recent solveBatch call (bench diagnostics).
export let PRE_D17=[];
export function solveBatch(ids,res){
  // Phase 0: guaranteed minimum — every cube gets p1j first, so all 10
  // have a first solution before any harvester starts.
  for(let i=0;i<ids.length;i++){
    if(res[i].sw===null)continue;
    const w0=WORK_USED;
    res[i].sw.runPass(Math.min(P1_MIN,workLeft()),p1j());
    res[i].nodes+=WORK_USED-w0;
    if(res[i].sw.best!==null){res[i].moves=res[i].sw.best.slice();res[i].bestLen=res[i].sw.bestLen;}
  }
  // Phase 1: p2j, bestLen-descending; >=17 full slice, <=16 minimal share.
  let p1Left=Math.min(P1_MAIN_CEIL,workLeft());
  const order1=ids.map((_,i)=>i).filter(i=>res[i].sw!==null&&res[i].bestLen>14).sort((a,b)=>res[b].bestLen-res[a].bestLen||a-b);
  for(const i of order1){
    if(p1Left<=0)break;
    const slice=res[i].bestLen<=16?P1_MIN_SHARE:P1_PER_CUBE;
    const w0=WORK_USED;
    res[i].sw.runPass(Math.min(slice,p1Left),p2j());
    const used=WORK_USED-w0;
    res[i].nodes+=used;p1Left-=used;
    if(res[i].sw.best!==null){res[i].moves=res[i].sw.best.slice();res[i].bestLen=res[i].sw.bestLen;}
    if(res[i].bestLen>=19&&p1Left>0){
      const w1=WORK_USED;
      res[i].sw.runPass(Math.min(P1_EXTRA,p1Left),p2j());
      const used2=WORK_USED-w1;
      res[i].nodes+=used2;p1Left-=used2;
      if(res[i].sw.best!==null){res[i].moves=res[i].sw.best.slice();res[i].bestLen=res[i].sw.bestLen;}
    }
  }
  // Phase 1B: (14,5)/(14,4) sweep, only bestLen>=18, variant-major
  // round-robin in bestLen-descending order.
  let p1bLeft=Math.min(P1B_CEIL,workLeft());
  for(const[bb,cap]of[[5,C145],[4,C144]]){
    for(let v=0;v<6;v++){
      const hardB=ids.map((_,i)=>i).filter(i=>res[i].sw!==null&&res[i].bestLen>=18).sort((a,b)=>res[b].bestLen-res[a].bestLen||a-b);
      for(const i of hardB){
        if(p1bLeft<=0)break;
        if(res[i].bestLen<18)continue;
        const w0=WORK_USED;
        res[i].sw.jobCap(14,bb,v,Math.min(cap,p1bLeft));
        const used=WORK_USED-w0;
        p1bLeft-=used;res[i].nodes+=used;
        if(res[i].sw.best!==null){res[i].moves=res[i].sw.best.slice();res[i].bestLen=res[i].sw.bestLen;}
      }
      if(p1bLeft<=0)break;
    }
    if(p1bLeft<=0)break;
  }
  const ida=new IDA();
  function sweep(bound,poolWORK,order,capFn){
    let pool=Math.min(poolWORK,workLeft());
    for(const i of order){
      if(pool<=0)break;
      const r=res[i];
      if(r.st===null||r.bestLen<=bound)continue;
      const rawLim=Math.min(capFn(i),Math.floor(pool/W_IDA));
      if(rawLim<=0)break;
      let out;
      try{out=ida.solveBound(r.st,bound,rawLim);}catch(e){continue;}
      const wcost=out.nodes*W_IDA;
      pool-=wcost;WORK_USED+=wcost;res[i].nodes+=wcost;
      if(out.found&&out.foundLen<r.bestLen){
        res[i]={sw:r.sw,st:r.st,moves:out.moves,bestLen:out.foundLen,nodes:r.nodes};
      }
    }
    return pool;
  }
  const desc=flt=>ids.map((_,i)=>i).filter(i=>res[i].st!==null&&flt(res[i])).sort((a,b)=>res[b].bestLen-res[a].bestLen||a-b);
  sweep(14,D14W,desc(r=>r.bestLen>14),()=>D14C);
  sweep(15,D15W,desc(r=>r.bestLen>15),i=>res[i].bestLen>=17?D15C_HI:D15C);
  sweep(16,D16W,desc(r=>r.bestLen>=17),()=>D16C);
  // Pass 2D: d=17, WORK-gated backup (D17_KEEP from the D17N=0 probe).
  // PRE_D17 records each cube's bestLen just before this phase, so the
  // bench can tell whether d=17 ever improved a cube (keep/drop input).
  PRE_D17=res.map(r=>r.bestLen);
  if(D17_KEEP){
    const hard=desc(r=>r.bestLen>=18);
    let d17Left=Math.min(D17W,workLeft());
    const rawPool=Math.floor(d17Left/W_IDA);
    const perCube=Math.floor(rawPool/Math.max(1,hard.length));
    const perBranch=Math.max(1,Math.floor(perCube/36));
    for(const i of hard){
      if(d17Left<=0)break;
      const ci=inv(res[i].st);
      let spent17=0;
      outer:
      for(let br=0;br<18;br++){
        for(const[st2,tag]of[[ci,'inv'],[res[i].st,'fwd']]){
          if(res[i].bestLen<=17)break outer;
          if(d17Left<=0)break outer;
          const rawLim=Math.min(perBranch,Math.floor(d17Left/W_IDA));
          if(rawLim<=0)break outer;
          let out;
          try{out=ida.solveBound(st2,17,rawLim,br);}catch(e){continue;}
          const wcost=out.nodes*W_IDA;
          d17Left-=wcost;WORK_USED+=wcost;spent17+=wcost;res[i].nodes+=wcost;
          if(out.found){
            let mv=out.moves;
            if(tag==='inv')mv=mv.slice().reverse().map(m=>iv(m));
            if(mv.length<res[i].bestLen){
              const test=res[i].st.slice(),tmp=new Int32Array(40);
              for(let k=0;k<mv.length;k++){cm(test,0,MC,mv[k]*40,tmp);test.set(tmp);}
              if(isS(test))res[i]={sw:res[i].sw,st:res[i].st,moves:mv,bestLen:mv.length,nodes:res[i].nodes};
            }
            break outer;
          }
        }
      }
    }
  }
  // Deep fallback: any cube still without a solution.
  for(let i=0;i<ids.length;i++){
    if(res[i].bestLen===25&&res[i].sw!==null){
      try{
        const w0=WORK_USED;
        const ok=res[i].sw.runDeep(Math.min(DEEPB,workLeft()));
        res[i].nodes+=WORK_USED-w0;
        if(ok)res[i]={sw:res[i].sw,st:res[i].st,moves:res[i].sw.best.slice(),bestLen:res[i].sw.bestLen,nodes:res[i].nodes};
      }catch(e){}
    }
  }
  return res;
}
if(process.argv[1]&&process.argv[1].endsWith('main.ts'))main();
