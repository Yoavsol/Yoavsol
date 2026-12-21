// The profile artwork is built from pixel sprites, a tiny bitmap font and
// a simulation of Conway's Game of Life. No dependencies or external assets.
// Call draw() to get the three SVG strings, keyed by filename without .svg.

export function draw(){
  const ink='#100e25', cream='#fff0ca', apricot='#ffab62', coral='#ff7166', lilac='#c5bcec', mint='#9fffc5';
  let body='', seed=414;
  const random=n=>{seed=seed*16807%2147483647;return Math.floor(n*seed/2147483647)};

  function rect(x,y,w,h,color,attrs=''){body+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" ${attrs}/>\n`}

  function path(d,color,attrs=''){body+=`<path fill="${color}" d="${d}" ${attrs}/>\n`}

  function group(x,y,scale=1){body+=`<g transform="translate(${x} ${y}) scale(${scale})">\n`}

  function end(){body+='</g>\n'}

  function label(x,y,size,color,str,spacing=0){body+=`<text x="${x}" y="${y}" font-family="ui-monospace,Menlo,Consolas,'Liberation Mono',monospace" font-size="${size}" letter-spacing="${spacing}" fill="${color}">${str}</text>\n`}
  const font={
    Y:[17,17,17,10,4,4,4],o:[0,0,14,17,17,17,14],a:[0,0,14,1,15,17,15],v:[0,0,17,17,17,10,4],
    S:[15,16,16,14,1,1,30],l:[6,2,2,2,2,2,7],r:[0,0,22,25,16,16,16],
    G:[15,16,16,23,17,17,15],e:[0,0,14,17,31,16,15],n:[0,0,30,17,17,17,17],
    T:[31,4,4,4,4,4,4],h:[16,16,30,17,17,17,17],u:[0,0,17,17,17,17,15],m:[0,0,26,21,21,21,21],b:[16,16,30,17,17,17,30],
    z:[0,0,31,2,4,8,31],c:[0,0,15,16,16,16,15]
  };

  function pixelText(x,y,s,str,color){
    let d='',offset=0;
    for(const ch of str){
      if(ch===' '){offset+=4;continue}
      font[ch].forEach((line,j)=>{for(let i=0;i<5;i++)if(line&(16>>i))d+=`M${offset+i} ${j}h1v1h-1Z`});
      offset+=6;
    }
    group(x,y,s);path(d,color);end();
  }

  function sprite(x,y,s,colors,rows){
    group(x,y,s);
    for(const [key,color] of Object.entries(colors)){
      let d='';
      rows.forEach((line,j)=>{for(let i=0;i<line.length;i++)if(line[i]===key)d+=`M${i} ${j}h1v1h-1Z`});
      path(d,color)
    }
    end()
  }

  function sprout(x,y,s){
    sprite(x,y,s,{k:ink,l:'#d0fa8b',g:'#7ed184',d:'#328574',b:'#27546a',p:apricot,o:'#ef7650',r:'#ae4354',w:cream},[
      '............kkkkk..','..........kklllgk..','.........klllggdk..','..kkkkkk.kgggddk...','..klllgkkkgddkk....','..kggglgkddkk......','...kddggkgk..kkkkk.','....kkddkgkkklllgk.','......kkkgkggggdk..','.........kgdddkk...','......kkkggkkk.....','....kkbbbbbbbkk....','...kpppppppppork...','...kwppoooooorrk...','...kkkkkkkkkkkkk...','....kopooooorrk....','....kopooooorrk....','....koooooorrrk....','.....koooorrrk.....','.....krrrrrrrk.....','......kkkkkkk......'
    ]);
  }
  // A glider, evolved with Conway's B3/S23 rule on a torus.

  function glider(){
    // Every four generations the glider advances by one column and one row.
    // On an 11 × 11 board the original five live cells return after 44 steps.
    const size=11, frames=size*4;
    let cells=new Set([1,size+2,2*size,2*size+1,2*size+2]);
    const at=(x,y)=>((y+size)%size)*size+(x+size)%size;
    let css='', shapes='';
    for(let t=0;t<frames;t++){
      let d='';
      for(const i of cells)d+=`M${(i%size)*3} ${Math.floor(i/size)*3}h2.7v2.7h-2.7Z`;
      shapes+=`<path class="f f${t}" d="${d}"/>\n`;
      css+=`.f${t}{animation-delay:${(t-frames)*180}ms}\n`;
      const next=new Set();
      for(let i=0;i<size*size;i++){
        const x=i%size,y=Math.floor(i/size);
        let count=0;
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)
          if((dx||dy)&&cells.has(at(x+dx,y+dy)))count++;
        if(count===3||(count===2&&cells.has(i)))next.add(i);
      }
      cells=next;
    }
    // The static frame keeps the glider visible with reduced motion enabled.
    body+=`<style>.f{opacity:0}.f15{opacity:1}
@media (prefers-reduced-motion:no-preference){
@keyframes life{0%{opacity:1}${100/frames}%,100%{opacity:0}}
.f{animation:life ${frames*180}ms steps(1,end) infinite}
${css}}</style><g fill="${mint}">${shapes}</g>`;
  }

  function svg(w,h,title){
    const result=`<svg xmlns="http://www.w3.org/2000/svg" width="${w*3}" height="${h*3}" viewBox="0 0 ${w} ${h}" role="img">
<title>${title}</title>
<defs><clipPath id="bounds"><rect width="${w}" height="${h}" rx="6"/></clipPath></defs>
<g clip-path="url(#bounds)">${body}</g></svg>\n`;
    body='';return result;
  }
  body+=`<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#161334"/><stop offset=".4" stop-color="#492962"/><stop offset=".73" stop-color="#b44875"/><stop offset="1" stop-color="#ff975b"/></linearGradient>
<linearGradient id="shade"><stop stop-color="#15132e"/><stop offset=".37" stop-color="#18142f" stop-opacity=".97"/><stop offset=".61" stop-color="#201630" stop-opacity="0"/></linearGradient>
<radialGradient id="crt"><stop stop-color="#23555a"/><stop offset="1" stop-color="#12273c"/></radialGradient>
</defs>`;
  rect(0,0,480,120,'url(#sky)');
  for(let i=0;i<108;i++)rect(random(480),random(84),1,1,i%4?lilac:cream,`opacity="${.15+random(70)/100}"`);
  for(const [x,y] of [[28,22],[150,18],[260,34],[315,15],[445,22],[458,55],[281,65]]){
    rect(x-2,y,5,1,apricot);rect(x,y-2,1,5,cream);
  }
  for(let i=-31;i<32;i++){
    if(i>2&&[4,9,10,16,17,18,24,25,26,27].includes(i))continue;
    const radius=Math.round(Math.sqrt(32*32-i*i));
    rect(302-radius,77+i,radius*2,1.04,i<-10?'#ffe59a':i<3?'#ffc070':i<14?'#ff9661':'#ff7364');
  }
  for(let i=0;i<32;i++){
    let x=220+random(245),y=55+random(42),w=6+random(32);
    rect(x,y,w,1+random(2),'#ffab91','opacity=".39"');
  }
  for(let j=0;j<3;j++){
    let d=`M0 120V${87+j*9}`,a=0;
    for(let x=0;x<480;x+=3){
      a=Math.min(8,Math.max(-8,a+random(7)-3));
      const y=Math.round(87+j*10+a+7*Math.sin(x/18+j*2)+5*Math.sin(x/8));
      d+=`V${y}h3`;
    }
    path(d+'V120Z',['#77406e','#492961','#2b204d'][j])
  }
  rect(0,0,480,120,'url(#shade)');
  for(let i=0;i<49;i++)rect(random(244),random(36),1,1,lilac,'opacity=".48"');
  for(const [x,y] of [[43,24],[178,15],[117,33]]){
    rect(x-1,y,3,1,apricot);rect(x,y-1,1,3,cream);
  }
  rect(0,119,480,31,'#211933');rect(0,119,480,1,'#ac5865');
  for(let i=0;i<58;i++)rect(random(480),120+random(30),6+random(40),1,'#57304c','opacity=".55"');
  rect(260,122,190,4,ink);rect(313,127,102,7,ink);
  // Warm grey desktop computer, CRT display and floppy drive.
  group(320,24);
  path('M3 0H80V2H88V5H93V9H96V93H92V98H2V95H-1V3H3Z',ink);
  rect(3,2,78,93,'#dfa68a');rect(81,5,8,90,'#98627b');rect(89,8,4,85,'#724b6c');
  rect(1,5,78,84,'#f9d7a7');rect(3,2,74,3,'#ffefd1');rect(1,5,2,82,cream);
  rect(77,5,3,84,'#d69885');rect(3,89,75,4,'#bf7c72');rect(6,93,71,3,'#65455a');
  for(let i=0;i<6;i++)rect(83,16+4*i,8,2,'#4d3557');
  rect(7,9,65,59,'#bd8378');rect(9,11,63,57,'#fff1c6');
  rect(10,12,60,54,'#704962');
  path('M15 13H65V15H68V18H69V59H67V63H64V64H15V62H12V59H11V18H13V15H15Z',ink);
  path('M18 16H62V18H65V21H66V56H64V59H61V61H18V59H15V56H14V21H16V18H18Z','url(#crt)');
  for(let i=0;i<21;i++)rect(16,18+i*2,48,.6,ink,'opacity=".32"');
  group(24,22);
  for(let y=0;y<11;y++)for(let x=0;x<11;x++)rect(x*3+1,y*3+1,.65,.65,'#63c2af','opacity=".36"');
  glider();end();
  path('M17 24V20H19V18H29V19H21V21H19V24Z','#65ada8');
  rect(9,75,7,7,'#b77a6f');rect(10,76,5,5,'#ffe9bf');rect(11,77,3,3,'#e46559');
  rect(39,77,32,4,'#ffedbb');rect(39,76,32,4,'#b97b6b');rect(40,77,30,2,ink);
  rect(32,77,4,2,'#4c6867');rect(33,77,2,1,mint);
  end();
  sprout(417,82,2);
  path('M368 124H415V126H424V129H432V133H429V130H421V128H413V126H368Z',ink);
  path('M313 124H399L409 136V141H302V136Z',ink);
  path('M314 125H398L406 135V138H305V135Z','#b37c80');
  path('M314 125H398L406 135H305Z','#ffdbab');
  for(let j=0;j<3;j++)for(let i=0;i<14;i++)rect(315+i*(5.5+j*.28)-j*2,126+3*j,j===2&&i===4?32:4.5,2,'#805368');
  rect(421,132,19,8,ink);rect(424,130,13,2,ink);rect(423,132,15,6,'#df9f87');rect(425,131,11,4,cream);rect(430,131,1,3,'#96647a');
  pixelText(21,49,4,'Yoav Solar','#73395a');pixelText(21,46,4,'Yoav Solar',cream);
  rect(253,70,13,4,coral);
  label(22,96,10.2,lilac,'Computer Science @ Tel Aviv University',-.2);
  const hero=svg(480,150,'Yoav Solar · Computer Science at Tel Aviv University · Conway’s Game of Life on a vintage computer');

  function project(plant){
    const accent=plant?mint:'#ffb47a';
    rect(0,0,244,116,plant?'#11272e':'#211c38');
    rect(0,0,244,116,'none',`rx="6" stroke="${plant?'#295050':'#423454'}" stroke-width="1.5"`);
    for(let i=0;i<36;i++)rect(162+random(78),4+random(42),1,1,accent,'opacity=".28"');
    path('M226 10h8v8h-1.5v-5.5l-7 7-1-1 7-7H226Z',accent);
    if(plant){
      sprout(174,6,2);
    }else{
      group(164,13);
      rect(0,2,50,30,ink);rect(2,0,46,34,ink);
      rect(2,3,46,28,'#b7626a');rect(3,2,44,27,'#fa9869');
      rect(6,5,38,17,'#ffe6ac');rect(6,10,38,3,'#ff8066');rect(6,13,38,4,'#cb566d');
      rect(11,11,28,9,ink);rect(15,13,19,5,'#674261');
      for(const x of [15,34]){
        rect(x-3,13,6,5,cream);rect(x-2,12,4,7,cream);rect(x-1,14,2,3,ink);
      }
      path('M8 31L11 24H39L42 31Z',ink);rect(13,26,24,4,'#724565');
      rect(16,27,2,2,cream);rect(32,27,2,2,cream);
      end()
    }
    pixelText(13,20,2.15,plant?'Green Thumb':'zoomrec',accent);
    const lines=plant?['Ask Gemini about a plant photo.','Schedule its next watering.']:['One command starts OBS, records','Zoom and checks for lost audio.'];
    lines.forEach((line,i)=>label(13,62+i*13,9.9,'#f6f1ed',line,-.31));
    rect(13,87,218,.6,plant?'#335159':'#4c405e');
    label(13,103,8.7,accent,plant?'Java  /  Firebase  /  Gemini':'Python  /  macOS  /  WebSocket');
    return svg(244,116,plant?'Green Thumb · Android plant care with Gemini':'zoomrec · A Python CLI for recording Zoom with OBS')
  }
  return {hero,green:project(true),zoom:project(false)}
}
