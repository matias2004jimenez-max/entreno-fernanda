// Codificador FIT (entrenamientos) + ZIP sin compresión. Se copia tal cual dentro de index.html.
const FIT=(()=>{
  const T=[0x0000,0xCC01,0xD801,0x1400,0xF001,0x3C00,0x2800,0xE401,0xA001,0x6C00,0x7800,0xB401,0x5000,0x9C01,0x8801,0x4400];
  const crc=(c,b)=>{let t=T[c&15];c=(c>>4)&0xFFF;c=c^t^T[b&15];t=T[c&15];c=(c>>4)&0xFFF;return c^t^T[(b>>4)&15]};
  const enc=new TextEncoder();
  const str=(s,n)=>{let t='';for(const ch of (s||'')){if(enc.encode(t+ch).length>n-1)break;t+=ch}const o=new Uint8Array(n);o.set(enc.encode(t));return o};
  // field: [num,size,base]
  const DEFS={
    0:[[0,1,0x00],[1,2,0x84],[2,2,0x84],[3,4,0x8C],[4,4,0x86]],
    26:[[4,1,0x00],[5,4,0x8C],[6,2,0x84],[8,24,0x07],[11,1,0x00]],
    27:[[254,2,0x84],[0,24,0x07],[1,1,0x00],[2,4,0x86],[3,1,0x00],[4,4,0x86],[5,4,0x86],[6,4,0x86],[7,1,0x00],[8,32,0x07]]
  };
  const LOCAL={0:0,26:1,27:2};let SER=(Date.now()/1000)>>>0;
  function build(name,sport,steps,subSport){
    const out=[];const p=b=>out.push(...b);
    const u8=v=>[v&255],u16=v=>[v&255,(v>>8)&255],u32=v=>[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];
    const def=g=>{const f=DEFS[g];p([0x40|LOCAL[g],0,0,...u16(g),f.length]);f.forEach(x=>p(x))};
    const val=(g,vals)=>{p([LOCAL[g]]);DEFS[g].forEach((f,i)=>{const v=vals[i];if(f[2]===0x07)p(str(v,f[1]));else if(f[1]===1)p(u8(v));else if(f[1]===2)p(u16(v));else p(u32(v))})};
    const now=Math.floor(Date.now()/1000)-631065600;
    SER=(SER+1)>>>0;def(0);val(0,[5,255,0,SER,now]);
    def(26);val(26,[sport,32,steps.length,name,subSport||0]);
    def(27);
    const NA=0xFFFFFFFF;
    steps.forEach((s,i)=>{
      if(s.repeatFrom!=null){val(27,[i,'',6,s.repeatFrom,0xFF,s.count,NA,NA,0xFF,'']);return}
      let dt=5,dv=NA;
      if(s.sec){dt=0;dv=s.sec*1000}else if(s.m){dt=1;dv=s.m*100}else if(s.reps){dt=29;dv=s.reps}
      let tt=2,tv=0,lo=NA,hi=NA;
      if(s.hr){tt=1;tv=0;lo=s.hr[0]+100;hi=s.hr[1]+100}
      const it={active:0,rest:1,warmup:2,cooldown:3,recovery:4}[s.int||'active'];
      val(27,[i,s.name,dt,dv,tt,tv,lo,hi,it,s.note||'']);
    });
    const data=new Uint8Array(out);
    const h=new Uint8Array(14);const dv2=new DataView(h.buffer);
    h[0]=14;h[1]=0x20;dv2.setUint16(2,2132,true);dv2.setUint32(4,data.length,true);h.set([46,70,73,84],8);
    let c=0;for(let i=0;i<12;i++)c=crc(c,h[i]);dv2.setUint16(12,c,true);
    c=0;for(const b of h)c=crc(c,b);for(const b of data)c=crc(c,b);
    const f=new Uint8Array(14+data.length+2);f.set(h);f.set(data,14);f[f.length-2]=c&255;f[f.length-1]=c>>8;
    return f;
  }
  // ZIP (store)
  const CT=new Uint32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0});
  const crc32=b=>{let c=0xFFFFFFFF;for(const x of b)c=CT[(c^x)&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
  function zip(files){
    const parts=[],cd=[];let off=0;
    for(const {name,data} of files){
      const nb=enc.encode(name),c=crc32(data),L=new Uint8Array(30+nb.length),d=new DataView(L.buffer);
      d.setUint32(0,0x04034b50,true);d.setUint16(4,20,true);d.setUint16(6,0x0800,true);d.setUint16(8,0,true);d.setUint16(10,0,true);d.setUint16(12,0x21,true);
      d.setUint32(14,c,true);d.setUint32(18,data.length,true);d.setUint32(22,data.length,true);d.setUint16(26,nb.length,true);L.set(nb,30);
      const C=new Uint8Array(46+nb.length),e=new DataView(C.buffer);
      e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint16(14,0x21,true);
      e.setUint32(16,c,true);e.setUint32(20,data.length,true);e.setUint32(24,data.length,true);e.setUint16(28,nb.length,true);e.setUint32(42,off,true);C.set(nb,46);
      parts.push(L,data);cd.push(C);off+=L.length+data.length;
    }
    const cdl=cd.reduce((a,b)=>a+b.length,0),E=new Uint8Array(22),g=new DataView(E.buffer);
    g.setUint32(0,0x06054b50,true);g.setUint16(8,files.length,true);g.setUint16(10,files.length,true);g.setUint32(12,cdl,true);g.setUint32(16,off,true);
    const all=[...parts,...cd,E],n=all.reduce((a,b)=>a+b.length,0),o=new Uint8Array(n);let q=0;for(const a of all){o.set(a,q);q+=a.length}
    return o;
  }
  return {build,zip};
})();
if(typeof module!=='undefined')module.exports=FIT;
