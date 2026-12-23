/* Tactical · data and drawings, taken as they are from the old Pitch session page (football-full-ui and its Como copy):
   zone maps, match analysis (passing network, cumulative xG, PPDA), the tactical review room (TACTICAL, lenses, the
   pitch scene across a passage) and the shared pitch helpers (formation, average positions, back-line height,
   delivery map). Kept in the old page's own form (global functions reading `state`) so the drawings stay exactly
   the same; tactical.js draws the page around them. Colours come from tactical.css. */
var state={tab:'overview',analysis:0,shapeTeam:'A',poss:'out',netTeam:'A',zoneMetric:'presses',
  tactical:false,tacDrill:'10v10',tacLens:'movement',tacPassage:1,tacFocus:'A2',tacCompare:false,tacTrails:true,tacGuides:true};
/* a number and its unit: the unit in a smaller span ("112 m/min") */
function uw(v){ var s=String(v); var m=s.match(/^(.+)\s+([A-Za-z%\/][^\s]*)$/); return m ? m[1]+'<span class="u">'+m[2]+'</span>' : s; }

/* ---- zone maps ---- */
function ZONEMETRICS(){ return [
  {k:'presses',    name:'Presses',             set:'presses', hue:'blue',  src:'video'},      /* counted, per team: tactical-maps.js */
  {k:'lost',       name:'Balls lost',          set:'lost',    hue:'amber', src:'video'},
  {k:'shots',      name:'Shots',               unit:'',   max:12,  hue:'blue',  src:'video', n:'from this drill',          note:'Most shots came from the top of the box.'},
  {k:'recoveries', name:'Ball recoveries',     unit:'',   max:10,  hue:'teal',  src:'video', n:'',            note:'Where the ball was won back under control.'},
  {k:'touches',    name:'Touches',             unit:'',   max:18,  hue:'teal',  src:'video', n:'',              note:'Where players touched the ball, not where they spent their time.'}
]; }
function zoneHue(h){ return h==='amber' ? '190,136,59' : h==='teal' ? '106,193,213' : '0,156,255'; }   /* the dark theme's series amber / teal / blue */
function zoneLines(W,H){ var cx=W/2,cy=H/2;
  return '<rect class="zl" x="3" y="3" width="'+(W-6)+'" height="'+(H-6)+'" rx="3"/>'
   +'<line class="zl" x1="'+cx+'" y1="3" x2="'+cx+'" y2="'+(H-3)+'"/>'
   +'<circle class="zl" cx="'+cx+'" cy="'+cy+'" r="15"/><circle class="zldot" cx="'+cx+'" cy="'+cy+'" r="1.1"/>'
   +'<rect class="zl" x="3" y="'+(cy-26)+'" width="28" height="52"/>'
   +'<rect class="zl" x="'+(W-31)+'" y="'+(cy-26)+'" width="28" height="52"/>';
}
function zoneGrid(m,drill){
  var COLS=6,ROWS=4,W=200,H=120,cw=(W-6)/COLS,ch=(H-6)/ROWS;
  function bias(c,r){ var cx=(c+0.5)/COLS, cy=(r+0.5)/ROWS, edge=Math.abs(cy-0.5)*2;
    if(m.k==='shots')      return Math.max(0, 1-Math.hypot(cx-0.86,cy-0.5)*1.9);
    if(m.k==='recoveries') return Math.max(0, (1-cx))*0.9+0.08;
    if(m.k==='touches')    return Math.max(0,(1-Math.abs(cx-0.5)*1.3))*(1-edge*0.45);
    if(m.k==='hsr')        return (0.35+cx*0.5)*(0.45+edge*0.6);
    return 0.4+(1-Math.abs(cx-0.5))*0.4;
  }
  function seed(c,r){ var x=Math.sin((c*7.13+r*3.31)+drill.length*5+m.k.length*11)*4113.73; return x-Math.floor(x); }
  var cells='';
  for(var r=0;r<ROWS;r++) for(var c=0;c<COLS;c++){
    var v=Math.max(0,Math.min(1, bias(c,r)*0.92+(seed(c,r)-0.5)*0.26));
    var op=(0.05+v*0.82).toFixed(2);
    cells+='<rect class="zcell" x="'+(3+c*cw).toFixed(1)+'" y="'+(3+r*ch).toFixed(1)+'" width="'+cw.toFixed(1)+'" height="'+ch.toFixed(1)+'" fill="rgba('+zoneHue(m.hue)+','+op+')"/>';
  }
  return '<svg class="zmap" viewBox="0 0 '+W+' '+H+'">'+cells+zoneLines(W,H)+'</svg>';
}
/* ---- match analysis ---- */
var MA_SHOTS={
  '10v10':{len:16, A:[[2.1,.08],[4.6,.31,1],[7.9,.12],[9.4,.42],[12.2,.21],[14.8,.28,1]], B:[[3.3,.19],[6.7,.09],[10.1,.36,1],[13.5,.14],[15.2,.10]]},
  '11v11':{len:27, A:[[3.8,.11],[6.2,.47,1],[9.9,.09],[13.4,.22],[17.1,.38],[21.6,.15],[24.9,.18,1]], B:[[2.4,.06],[5.5,.21],[11.8,.33,1],[16.3,.12],[22.7,.17]]}
};
var MA_PPDA={
  '10v10':{bins:['0–4′','4–8′','8–12′','12–16′'], A:[7.2,6.1,8.4,6.8], B:[10.9,12.4,9.8,11.6]},
  '11v11':{bins:['0–5′','5–10′','10–15′','15–20′','20–27′'], A:[8.9,7.4,9.6,10.8,8.1], B:[9.3,10.6,8.8,11.9,12.7]}
};
function maField(W,H){ var cx=W/2,cy=H/2;
  return '<rect class="mf" x="3" y="3" width="'+(W-6)+'" height="'+(H-6)+'" rx="3"/>'
    +'<line class="ml" x1="'+cx+'" y1="3" x2="'+cx+'" y2="'+(H-3)+'"/>'
    +'<circle class="ml" cx="'+cx+'" cy="'+cy+'" r="16"/>'
    +'<rect class="ml" x="3" y="'+(cy-28)+'" width="30" height="56"/>'
    +'<rect class="ml" x="'+(W-33)+'" y="'+(cy-28)+'" width="30" height="56"/>';
}
function maSeed(a,b){ var x=Math.sin(a*12.9898+b*78.233)*43758.5453; return x-Math.floor(x); }
function passNetwork(team,drill){
  var W=200,H=128, pts=formation(team,'in'), col=team==='A'?'var(--teamA)':'var(--teamB)', dk=drill==='11v11'?3:1;
  var edges=[];
  for(var i=0;i<pts.length;i++) for(var j=i+1;j<pts.length;j++){
    var d=Math.hypot(pts[i].x-pts[j].x, pts[i].y-pts[j].y); if(d>48) continue;
    var w=Math.round((1-d/48)*10*(0.5+maSeed(i+dk+(team==='B'?5:0),j))+1); if(w>=3) edges.push({a:i,b:j,w:w});
  }
  var inv=pts.map(function(){return 0;}); edges.forEach(function(e){inv[e.a]+=e.w; inv[e.b]+=e.w;});
  var mx=Math.max.apply(null,inv)||1, wmax=Math.max.apply(null,edges.map(function(e){return e.w;}))||1;
  var es=edges.map(function(e){ var p=pts[e.a],q=pts[e.b];
    return '<line class="ma-edge" x1="'+p.x+'" y1="'+p.y+'" x2="'+q.x+'" y2="'+q.y+'" stroke="'+col+'" stroke-width="'+(0.5+e.w/wmax*2.3).toFixed(2)+'" stroke-opacity="'+(0.22+e.w/wmax*0.55).toFixed(2)+'"/>'; }).join('');
  var ns=pts.map(function(p,i){ var r=3.4+inv[i]/mx*4.4;
    return '<circle class="ma-node" cx="'+p.x+'" cy="'+p.y+'" r="'+r.toFixed(2)+'" fill="'+col+'"/><text class="ma-lab" x="'+p.x+'" y="'+p.y+'">'+(isNaN(+p.lab)?p.lab:+p.lab)+'</text>'; }).join('');
  var total=edges.reduce(function(s,e){return s+e.w;},0);
  var top=inv.indexOf(mx);
  return {svg:'<svg class="ma-pitch" viewBox="0 0 '+W+' '+H+'">'+maField(W,H)+es+ns+'</svg>', passes:total, links:edges.length, hub:pts[top].lab};
}
function xgRace(k){
  var d=MA_SHOTS[k], W=300,H=170,L=30,R=38,T=12,B=26, ymax=1.75;
  var X=function(m){return L+m/d.len*(W-L-R);}, Y=function(v){return T+(1-v/ymax)*(H-T-B);};
  var g='';
  [0,0.5,1,1.5].forEach(function(v){ g+='<line class="xg-grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'"/><text class="xg-ax" x="'+(L-5)+'" y="'+(Y(v)+3).toFixed(1)+'" text-anchor="end">'+v.toFixed(1)+'</text>'; });
  (k==='11v11'?[0,9,18,27]:[0,4,8,12,16]).forEach(function(m){ g+='<text class="xg-ax" x="'+X(m).toFixed(1)+'" y="'+(H-10)+'" text-anchor="middle">'+m+'′</text>'; });
  function line(arr,cls){ var c=0, p='M'+X(0).toFixed(1)+' '+Y(0).toFixed(1), goals='';
    arr.forEach(function(s){ p+=' H'+X(s[0]).toFixed(1); c+=s[1]; p+=' V'+Y(c).toFixed(1); if(s[2]) goals+='<circle class="xg-goal '+cls+'" cx="'+X(s[0]).toFixed(1)+'" cy="'+Y(c).toFixed(1)+'" r="3.2"/>'; });
    p+=' H'+X(d.len).toFixed(1); return {d:p, goals:goals, total:c}; }
  var a=line(d.A,'a'), b=line(d.B,'b');
  var lab='<text class="xg-end a" x="'+(W-R+4)+'" y="'+(Y(a.total)+3).toFixed(1)+'">'+a.total.toFixed(2)+'</text><text class="xg-end b" x="'+(W-R+4)+'" y="'+(Y(b.total)+3).toFixed(1)+'">'+b.total.toFixed(2)+'</text>';
  var goalsA=d.A.filter(function(s){return s[2];}).length, goalsB=d.B.filter(function(s){return s[2];}).length;
  return {svg:'<svg class="xg-svg" viewBox="0 0 '+W+' '+H+'">'+g+'<path class="xg-line b" d="'+b.d+'"/><path class="xg-line a" d="'+a.d+'"/>'+b.goals+a.goals+lab+'</svg>', a:a.total, b:b.total, ga:goalsA, gb:goalsB, sa:d.A.length, sb:d.B.length};
}
function ppdaBars(k){
  var d=MA_PPDA[k], W=640,H=150,L=34,R=10,T=16,B=26, ymax=14, n=d.bins.length, gw=(W-L-R)/n;
  var Y=function(v){return T+(1-v/ymax)*(H-T-B);};
  var g=''; [0,4,8,12].forEach(function(v){ g+='<line class="xg-grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'"/><text class="xg-ax" x="'+(L-6)+'" y="'+(Y(v)+3).toFixed(1)+'" text-anchor="end">'+v+'</text>'; });
  var bars='';
  d.bins.forEach(function(lb,i){ var x0=L+i*gw, bw=Math.min(46,gw*0.28);
    [['a',d.A[i]],['b',d.B[i]]].forEach(function(t,j){ var x=x0+gw/2-bw-2+j*(bw+4), v=t[1];
      bars+='<rect class="pp-bar '+t[0]+'" x="'+x.toFixed(1)+'" y="'+Y(v).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+(Y(0)-Y(v)).toFixed(1)+'" rx="2"/><text class="pp-val" x="'+(x+bw/2).toFixed(1)+'" y="'+(Y(v)-4).toFixed(1)+'" text-anchor="middle">'+v.toFixed(1)+'</text>'; });
    bars+='<text class="xg-ax" x="'+(x0+gw/2).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle">'+lb+'</text>'; });
  var avg=function(a){return (a.reduce(function(s,v){return s+v;},0)/a.length).toFixed(1);};
  return {svg:'<svg class="pp-svg" viewBox="0 0 '+W+' '+H+'">'+g+bars+'</svg>', a:avg(d.A), b:avg(d.B)};
}
/* ---- tactical review room ---- */
var TACTICAL={
  '10v10':{
    title:'10v10 game', meta:'Preseason · 60 × 45 m · 00:23 sequence',
    objective:'React together after losing possession. Apply pressure when support is available; recover inside when it is not.',
    seq:{secs:23,total:'00:23'},
    focus:[{v:'A2',l:'Team A · P2 (first presser)'},{v:'Aunit',l:'Team A · reacting unit'},{v:'B',l:'Team B · in possession'}],
    passages:[
      {t:'00:00',tag:'Before the response',title:'Read the situation',desc:'Look at the players around the ball and the space they would need to protect.',img:'session_recap.jpg'},
      {t:'00:07',tag:'Pressure & support',title:'Connect the first response',desc:'Follow the first movement towards the ball and the support around it.',img:'counterpress.jpg'},
      {t:'00:15',tag:'Unit recovery',title:'Protect the space behind',desc:'Look beyond the ball. Follow the unit’s shape as the passage develops.',img:'back_lines.jpg'}
    ],
    verdict:{
      head:'Team A reacted together; Team B left the gap behind the press.',
      body:'Across 50 turnovers Team A counterpressed 71% of the time and won the ball back inside 8 seconds on 46%. Team B pressed 46% and recovered 27%. The difference is the second runner — Team A’s support arrives, Team B’s is late, and the space opens behind the first presser.',
      metrics:[{v:'71%',cls:'a',l:'Team A pressed in 5 s'},{v:'46%',cls:'b',l:'Team B pressed in 5 s'},{v:'3.4 s',l:'Fastest ball recovered'},{v:'6',l:'Clips flagged to staff'}]
    },
    decisions:[
      {ic:'target',k:'Tactics',title:'Keep the counterpress on the touchline pass',why:'It won the ball back 3 of 4 times for Team A and 1 of 11 for Team B. Make that cue the trigger both teams drill next session.',tag:'Keep',tagc:'pos',cta:'Add to session plan'},
      {ic:'activity',k:'Load · manage',title:'P13 — hardest stop of the day at −7.17 m/s²',why:'On rising weekly load. One spike, not a trend yet — cap his high-intensity reps and review the clip before you pick the XI.',tag:'Flag',tagc:'warn',cta:'Open P13 load'},
      {ic:'users',k:'Selection',title:'Lean the starting XI to the unit that held its shape',why:'P11 drove the press and the support held; P07’s side left the gap twice. Team A’s middle three kept the better spacing for the weekend.',tag:'Consider',tagc:'hold',cta:'Compare XI shape'}
    ],
    startxi:{call:'Reaction and shape point to a midfield-led XI for the weekend.',items:[
      {tag:'Start',tagc:'pos',who:'P11 · CM',why:'drove the press; support arrived behind him'},
      {tag:'Manage',tagc:'warn',who:'P13 · W',why:'hardest stop −7.17 m/s², rising load'},
      {tag:'Watch',tagc:'hold',who:'P07 · FB',why:'left the gap behind the press twice'}
    ]}
  },
  '11v11':{
    title:'11v11', meta:'Preseason · 75 × 55 m · 00:27 sequence',
    objective:'Build out from the goalkeeper and break the first line. Keep width, offer a dropping angle, and don’t force the pass when it isn’t on.',
    seq:{secs:21,total:'00:21'},
    focus:[{v:'A11',l:'Team A · P11 (dropping pivot)'},{v:'Aback',l:'Team A · back line'},{v:'B',l:'Team B · pressing'}],
    passages:[
      {t:'00:00',tag:'Goal kick',title:'Set the first picture',desc:'Back line splits and a pivot drops — see who offers the first clean angle.',img:'buildup_final.jpg'},
      {t:'00:06',tag:'Break the line',title:'Find the free man',desc:'Follow the pass that beats the first presser and the runner beyond it.',img:'run_behind.jpg'},
      {t:'00:14',tag:'Lost in own third',title:'When it isn’t on',desc:'Watch the forced pass that handed the ball back — the angle wasn’t there.',img:'buildup_lost.jpg'}
    ],
    verdict:{
      head:'Team A built out cleanly; Team B forced it and lost the ball in its own third.',
      body:'Of 29 goal-kick build-ups, Team A escaped the first line 9 of 15 and Team B 10 of 14 — but Team B lost it in its own third four times to a forced pass. Every goal kick drew a high press; the escape came from a dropping pivot and a free full-back, not a longer ball.',
      metrics:[{v:'9 / 15',cls:'a',l:'Team A escaped the press'},{v:'10 / 14',cls:'b',l:'Team B escaped the press'},{v:'4',l:'Team B losses, own third'},{v:'112 m/min',l:'Live tempo'}]
    },
    decisions:[
      {ic:'target',k:'Tactics',title:'Drop a pivot on every goal kick',why:'It turned the press 9 of 15 times for Team A. Make the dropping angle the first option before any long ball.',tag:'Keep',tagc:'pos',cta:'Add to session plan'},
      {ic:'activity',k:'Load · watch',title:'The 11v11 carried the session’s fast running',why:'27 min at 66% ball-in-play, 112 m/min live. Check high-speed totals on the wide players before the weekend.',tag:'Watch',tagc:'warn',cta:'Open load compare'},
      {ic:'users',k:'Selection',title:'Trust the left-sided build (P03–P11)',why:'That channel escaped the press cleanly; the right side forced it twice. Favour the left pairing to start.',tag:'Consider',tagc:'hold',cta:'Compare XI shape'}
    ],
    startxi:{call:'The clean build came down the left — start that pairing and keep width.',items:[
      {tag:'Start',tagc:'pos',who:'P03 · LB',why:'offered the free angle on the overload'},
      {tag:'Start',tagc:'pos',who:'P11 · CM',why:'dropped to beat the first line'},
      {tag:'Watch',tagc:'hold',who:'right-side build',why:'forced the pass, lost it twice'}
    ]}
  },
  crossing:{
    title:'Crossing & finishing', meta:'Preseason · half-pitch · 00:15 sequence',
    objective:'Reach an attacker first. Pick the delivery for the run — cut-back, far post or near post — and finish first-time where it’s on.',
    seq:{secs:15,total:'00:15'},
    focus:[{v:'A13',l:'Team A · P13 (server)'},{v:'Abox',l:'Team A · box runners'},{v:'B',l:'Team B · defending'}],
    passages:[
      {t:'00:00',tag:'Set the delivery',title:'Read the run',desc:'See where the attacker is going before the ball is struck.',img:'cutback.jpg'},
      {t:'00:05',tag:'Attacker first',title:'Cut-back that found the run',desc:'Follow the delivery that reached an attacker ahead of the defender.',img:'cutback.jpg'},
      {t:'00:11',tag:'Defender first',title:'Near-post, cleared',desc:'Watch the near-post ball the defender reached first — wrong pick for the run.',img:'nearpost.jpg'}
    ],
    verdict:{
      head:'Cut-backs and far-post balls found an attacker; near-post deliveries didn’t.',
      body:'Of 38 deliveries, 63% reached an attacker first and led to 30 shots and 3 goals. Cut-backs and far-post balls found an attacker 15 times out of 20; near-post balls 3 out of 8. P05 was the most reliable from the right: 6 of 7 found.',
      metrics:[{v:'63%',l:'Reached an attacker first'},{v:'30',l:'Shots · 3 goals'},{v:'6 / 7',cls:'a',l:'P05 deliveries found'},{v:'3 / 8',l:'Near-post balls found'}]
    },
    decisions:[
      {ic:'target',k:'Tactics',title:'Coach the cut-back as the default delivery',why:'It found an attacker far more than the near-post ball. Drill the pull-back from the byline next session.',tag:'Keep',tagc:'pos',cta:'Add to session plan'},
      {ic:'activity',k:'Load · note',title:'Low volume — a finishing block',why:'48 m/min across 15 min. Not a load driver; fine the day before a game.',tag:'OK',tagc:'hold',cta:'Open load compare'},
      {ic:'users',k:'Selection',title:'P05 is the most reliable server',why:'6 of 7 deliveries found an attacker, the best of the seven crossers. P06 and P14 did it from the left, 5 of 6 each.',tag:'Consider',tagc:'hold',cta:'Compare XI shape'}
    ],
    startxi:{call:'Build the wide threat around the server who found the runs.',items:[
      {tag:'Start',tagc:'pos',who:'P05 · RB',why:'6 of 7 deliveries found an attacker'},
      {tag:'Start',tagc:'pos',who:'P18 · ST',why:'arrived first on the cut-backs'},
      {tag:'Note',tagc:'hold',who:'near-post routine',why:'3 of 8 — pick the run before the ball'}
    ]}
  }
};
TACTICAL.warmup=TACTICAL['10v10'];
function tacData(){ return TACTICAL[state.tacDrill]||TACTICAL['10v10']; }
var TACLENS=[
  {k:'movement',name:'Movement',desc:'The focus player’s tracked path through the passage, with the rest of the unit’s short trails.'},
  {k:'heatmap',name:'Heatmap',desc:'Occupancy density for this passage — denser, warmer colour means more time in that space.'},
  {k:'passing',name:'Passing',desc:'The pass sequence through this moment — follow the ball from player to player.'},
  {k:'shots',name:'Shots',desc:'Where the efforts came from — goals, saved and off target — with the conversion rate.'},
  {k:'shape',name:'Shape',desc:'Inspect the group’s footprint and the space between teammates.'}
];
function tacLensObj(){ return TACLENS.filter(function(l){return l.k===state.tacLens;})[0]||TACLENS[2]; }

/* --- pitch scene: the shape DEVELOPS across the passage (t:0 = start of
 * sequence, 1 = end). Passage index maps to a t in tacticalReview, so the
 * tactical snapshot, compare frames and trails all reflect the selected
 * passage rather than one fixed frame. --- */
function tacFin(o){ var A=o.A, ax=0, ay=0; A.forEach(function(p){ax+=p.x;ay+=p.y;}); ax/=A.length; ay/=A.length;
  o.heat=[{x:ax,y:ay,rx:34,ry:26},{x:o.ball.x,y:o.ball.y,rx:18,ry:15}]; return o; }
function tacScene(t){
  function L(a,b){ return a+(b-a)*t; }
  var drill=state.tacDrill;
  if(drill==='11v11'){
    var A=[
      {x:L(50,72),y:58,lab:'11',foc:true},
      {x:L(34,46),y:L(42,44),lab:'5'},
      {x:L(70,96),y:L(46,48),lab:'8'},
      {x:L(72,98),y:L(76,74),lab:'12'},
      {x:L(34,48),y:L(80,78),lab:'2'},
      {x:16,y:60,lab:'1'}
    ];
    var B=[{x:L(64,78),y:54,lab:'16'},{x:L(52,64),y:L(40,38),lab:'17'},{x:L(50,62),y:L(80,78),lab:'18'},{x:L(100,116),y:60,lab:'6'}];
    var ball={x:L(50,72),y:58};
    return tacFin({A:A,B:B,ball:ball,hull:[A[1],A[2],A[3],A[4]],guides:[A[2],A[1]],attack:'Team A builds right →',
      pass:[[5,4],[4,0],[0,2]],
      shots:[{x:168,y:54,o:'goal'},{x:176,y:48,o:'save'},{x:172,y:66,o:'save'},{x:182,y:58,o:'miss'},{x:160,y:70,o:'miss'}],
      conv:{pct:'20%',label:'5 shots · 1 goal'}});
  }
  if(drill==='crossing'){
    var A=[
      {x:L(138,152),y:L(34,24),lab:'13',foc:true},
      {x:L(166,172),y:L(52,50),lab:'16'},
      {x:L(182,186),y:L(72,70),lab:'18'},
      {x:L(146,150),y:L(88,90),lab:'11'},
      {x:L(116,120),y:58,lab:'8'}
    ];
    var B=[{x:L(164,168),y:50,lab:'4'},{x:L(178,182),y:66,lab:'6'},{x:192,y:58,lab:'1'}];
    var ball={x:L(140,152),y:L(36,26)};
    return tacFin({A:A,B:B,ball:ball,hull:[A[1],A[2],A[0],A[3]],guides:[A[1],A[2]],attack:'Delivery into the box →',
      pass:[[0,1],[0,2]],
      shots:[{x:179,y:54,o:'goal'},{x:177,y:58,o:'goal'},{x:189,y:65,o:'goal'},{x:184,y:52,o:'save'},{x:170,y:49,o:'save'},{x:171,y:72,o:'save'},{x:186,y:69,o:'save'},{x:173,y:64,o:'save'},{x:187,y:48,o:'save'},{x:181,y:65,o:'save'},{x:177,y:49,o:'save'},{x:170,y:55,o:'save'},{x:167,y:64,o:'save'},{x:167,y:72,o:'miss'},{x:187,y:43,o:'miss'},{x:156,y:49,o:'miss'},{x:163,y:53,o:'miss'},{x:160,y:59,o:'miss'},{x:156,y:70,o:'miss'},{x:186,y:82,o:'miss'},{x:180,y:82,o:'miss'},{x:189,y:74,o:'miss'},{x:169,y:81,o:'miss'},{x:176,y:76,o:'miss'},{x:165,y:47,o:'miss'},{x:170,y:44,o:'miss'},{x:166,y:38,o:'miss'},{x:164,y:42,o:'miss'},{x:189,y:58,o:'miss'},{x:178,y:45,o:'miss'}],
      conv:{pct:'10%',label:'30 shots · 3 goals'}});
  }
  /* 10v10 — the press converges on the ball from start to end of the passage */
  var A=[
    {x:L(98,118),y:62,lab:'2',foc:true},
    {x:L(88,100),y:L(48,46),lab:'5'},
    {x:L(128,130),y:46,lab:'4'},
    {x:L(132,132),y:72,lab:'12'},
    {x:L(90,106),y:L(76,74),lab:'8'}
  ];
  var B=[{x:L(118,128),y:L(58,56),lab:'10',carry:true},{x:L(146,152),y:48,lab:'7'},{x:L(150,156),y:72,lab:'9'},{x:L(84,90),y:60,lab:'6'}];
  var ball={x:L(122,132),y:L(58,57)};
  return tacFin({A:A,B:B,ball:ball,hull:[A[1],A[2],A[3],A[4]],guides:[B[1],B[3]],attack:'Attacking direction →',
    pass:[[0,1],[1,2]],
    shots:[{x:170,y:56,o:'goal'},{x:178,y:50,o:'save'},{x:184,y:66,o:'miss'},{x:166,y:70,o:'miss'}],
    conv:{pct:'25%',label:'4 shots · 1 goal'}});
}
function tacField(W,H){ var cx=W/2,cy=H/2;
  return '<rect class="f" x="3" y="3" width="'+(W-6)+'" height="'+(H-6)+'" rx="3"/>'
   +'<line class="ln" x1="'+cx+'" y1="3" x2="'+cx+'" y2="'+(H-3)+'"/>'
   +'<circle class="ln" cx="'+cx+'" cy="'+cy+'" r="15"/><circle class="lndot" cx="'+cx+'" cy="'+cy+'" r="1.1"/>'
   +'<rect class="ln" x="3" y="'+(cy-26)+'" width="28" height="52"/><rect class="ln" x="3" y="'+(cy-13)+'" width="11" height="26"/>'
   +'<rect class="ln" x="'+(W-31)+'" y="'+(cy-26)+'" width="28" height="52"/><rect class="ln" x="'+(W-14)+'" y="'+(cy-13)+'" width="11" height="26"/>';
}
/* which dots the Focus control emphasises (the rest dim) */
function tacEmph(sc){
  var f=state.tacFocus, A=[], B=[], focIdx=0;
  sc.A.forEach(function(p,i){ if(p.foc) focIdx=i; });
  if(f==='B'){ B=sc.B.map(function(_,i){return i;}); }
  else if(f==='Aunit'){ A=sc.A.map(function(_,i){return i;}); }
  else if(f==='Aback'){ A=[1,4,5].filter(function(i){return i<sc.A.length;}); }
  else if(f==='Abox'){ A=[1,2,3].filter(function(i){return i<sc.A.length;}); }
  else { A=[focIdx]; }
  return {A:A,B:B};
}
function tacArrowPath(a,b){ return 'M'+a.x.toFixed(1)+' '+a.y.toFixed(1)+' L'+b.x.toFixed(1)+' '+b.y.toFixed(1); }
function tacHead(a,b,cls){ var ang=Math.atan2(b.y-a.y,b.x-a.x), s=3.2;
  var x1=(b.x-s*Math.cos(ang-0.5)).toFixed(1), y1=(b.y-s*Math.sin(ang-0.5)).toFixed(1);
  var x2=(b.x-s*Math.cos(ang+0.5)).toFixed(1), y2=(b.y-s*Math.sin(ang+0.5)).toFixed(1);
  return '<polygon class="'+cls+'" points="'+b.x.toFixed(1)+','+b.y.toFixed(1)+' '+x1+','+y1+' '+x2+','+y2+'"/>';
}
function tacPitch(lens,tCur,tPrev){
  if(tCur==null)tCur=1; if(tPrev==null)tPrev=0;
  var W=200,H=120, sc=tacScene(tCur);
  var defs='<defs>'
    +'<radialGradient id="trheatblue" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#009CFF" stop-opacity="0.9"/><stop offset="45%" stop-color="#009CFF" stop-opacity="0.46"/><stop offset="100%" stop-color="#009CFF" stop-opacity="0"/></radialGradient>'
    +'<linearGradient id="trtrail" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="200" y2="0"><stop offset="0%" stop-color="#5CC2FF"/><stop offset="55%" stop-color="#009CFF"/><stop offset="100%" stop-color="#7A56E5"/></linearGradient>'
    +'</defs>';
  var layers='', showDots=true, showBall=true;

  if(lens==='heatmap'){ showDots=false; showBall=false;
    var cent=sc.heat[0], fdot=sc.A.filter(function(p){return p.foc;})[0]||cent;
    layers+='<g style="mix-blend-mode:multiply">'
      +'<ellipse cx="'+cent.x.toFixed(1)+'" cy="'+cent.y.toFixed(1)+'" rx="'+(cent.rx*1.5).toFixed(1)+'" ry="'+(cent.ry*1.5).toFixed(1)+'" fill="url(#trheatblue)"/>'
      +'<ellipse cx="'+fdot.x.toFixed(1)+'" cy="'+fdot.y.toFixed(1)+'" rx="17" ry="14" fill="url(#trheatblue)"/>'
      +'<ellipse cx="'+sc.ball.x.toFixed(1)+'" cy="'+sc.ball.y.toFixed(1)+'" rx="13" ry="11" fill="url(#trheatblue)"/></g>';
  }
  else if(lens==='shape'){ layers+='<polygon class="hull" points="'+sc.hull.map(function(p){return p.x.toFixed(1)+','+p.y.toFixed(1);}).join(' ')+'"/>'; }
  else if(lens==='movement'){
    var fi=0; sc.A.forEach(function(p,i){ if(p.foc) fi=i; });
    var fp=[0,0.34,0.67,1].map(function(tt){ return tacScene(tt).A[fi]; });
    var d='M'+fp[0].x.toFixed(1)+' '+fp[0].y.toFixed(1);
    for(var k=1;k<fp.length;k++){ var a=fp[k-1],b=fp[k],mx=((a.x+b.x)/2).toFixed(1),my=(Math.min(a.y,b.y)-3).toFixed(1); d+=' Q'+mx+' '+my+' '+b.x.toFixed(1)+' '+b.y.toFixed(1); }
    if(state.tacTrails){ var prev=tacScene(tPrev);
      layers+=sc.A.map(function(p,i){ if(p.foc) return ''; var q=prev.A[i]; if(Math.abs(p.x-q.x)<0.6&&Math.abs(p.y-q.y)<0.6) return ''; var mx=((p.x+q.x)/2).toFixed(1),my=(Math.min(p.y,q.y)-3).toFixed(1); return '<path class="trail a" stroke-width="1" d="M'+q.x.toFixed(1)+' '+q.y.toFixed(1)+' Q'+mx+' '+my+' '+p.x.toFixed(1)+' '+p.y.toFixed(1)+'"/>'; }).join('');
    }
    layers+='<path class="ppath" d="'+d+'"/>'+fp.map(function(p,i){ return '<circle class="psample'+(i===fp.length-1?' head':'')+'" cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="'+(i===fp.length-1?2.2:1.7)+'"/>'; }).join('');
  }
  else if(lens==='passing'){
    (sc.pass||[]).forEach(function(pr){ var a=sc.A[pr[0]], b=sc.A[pr[1]]; if(!a||!b) return; layers+='<path class="parrow" d="'+tacArrowPath(a,b)+'"/>'+tacHead(a,b,'parrowhead'); });
  }
  else if(lens==='shots'){ showDots=false; showBall=false;
    (sc.shots||[]).forEach(function(s){ var cls=s.o==='goal'?'goal':(s.o==='save'?'save':'miss'); layers+='<circle class="shot '+cls+'" cx="'+s.x+'" cy="'+s.y+'" r="'+(s.o==='goal'?2.7:2.4)+'"/>'; });
    if(sc.conv){ var rx=24,ry=22,rr=9,C=2*Math.PI*rr,pf=parseFloat(sc.conv.pct)/100||0;
      layers+='<circle class="ring-bg" cx="'+rx+'" cy="'+ry+'" r="'+rr+'"/><circle class="ring-fg" cx="'+rx+'" cy="'+ry+'" r="'+rr+'" stroke-dasharray="'+(C*pf).toFixed(2)+' '+(C*(1-pf)).toFixed(2)+'" transform="rotate(-90 '+rx+' '+ry+')"/><text class="ring-t" x="'+rx+'" y="'+ry+'">'+sc.conv.pct+'</text>';
    }
    layers+='<g class="shot-leg"><circle class="shot goal" cx="10" cy="'+(H-13)+'" r="2.2"/><text x="15" y="'+(H-13)+'">Goal</text>'
      +'<circle class="shot save" cx="35" cy="'+(H-13)+'" r="2"/><text x="40" y="'+(H-13)+'">Saved</text>'
      +'<circle class="shot miss" cx="64" cy="'+(H-13)+'" r="2"/><text x="69" y="'+(H-13)+'">Off</text></g>';
  }

  var guides='';
  if(state.tacGuides && (lens==='shape'||lens==='movement'||lens==='passing')){ sc.guides.forEach(function(p){ guides+='<path class="guide" d="M'+sc.ball.x.toFixed(1)+' '+sc.ball.y.toFixed(1)+' L'+p.x.toFixed(1)+' '+p.y.toFixed(1)+'"/>'; }); }
  var emph=tacEmph(sc), emphOn=(emph.A.length+emph.B.length)>0;
  function dots(arr,team,set){ return arr.map(function(p,i){ var isE=set.indexOf(i)>-1; var op=(emphOn&&!isE)?' opacity="0.4"':''; var r=isE?5.2:4.4; var ring=isE?'<circle class="focus" cx="'+p.x+'" cy="'+p.y+'" r="8"/>':''; return ring+'<circle class="dot '+team+'" cx="'+p.x+'" cy="'+p.y+'" r="'+r+'"'+op+'/><text class="dlab" x="'+p.x+'" y="'+p.y+'"'+op+'>'+p.lab+'</text>'; }).join(''); }
  var dotsSvg=showDots?(dots(sc.B,'b',emph.B)+dots(sc.A,'a',emph.A)):'';
  var ball=showBall?('<rect class="ball" x="'+(sc.ball.x-2.3)+'" y="'+(sc.ball.y-2.3)+'" width="4.6" height="4.6" rx="1" transform="rotate(45 '+sc.ball.x+' '+sc.ball.y+')"/><text class="balltag" x="'+sc.ball.x+'" y="'+(sc.ball.y-6)+'">BALL</text>'):'';
  return '<svg class="tr-pitch" viewBox="0 0 '+W+' '+H+'">'+defs+tacField(W,H)+layers+guides+dotsSvg+ball+'</svg>';
}
function tacMini(t,solid){ var W=200,H=120, sc=tacScene(t);
  var dash=solid?'':' style="stroke-dasharray:3 2.4;opacity:.85"';
  var hull='<polygon class="hull"'+dash+' points="'+sc.hull.map(function(p){return p.x.toFixed(1)+','+p.y.toFixed(1);}).join(' ')+'"/>';
  var dots=sc.A.map(function(p){ return '<circle class="dot a" cx="'+p.x+'" cy="'+p.y+'" r="'+(p.foc?3.6:2.8)+'" '+(solid?'':'opacity="0.55"')+'/>'; }).join('');
  var ball='<rect class="ball" x="'+(sc.ball.x-2)+'" y="'+(sc.ball.y-2)+'" width="4" height="4" rx="1" transform="rotate(45 '+sc.ball.x+' '+sc.ball.y+')"/>';
  return '<svg class="tr-pitch" viewBox="0 0 '+W+' '+H+'">'+tacField(W,H)+hull+dots+ball+'</svg>';
}

/* ---- shared pitch helpers ---- */
function formation10(team,phase){
  var pts=[],pls; if(team==='A'){pls=['01','02','03','05','11','08','12','15','16','19'];}else{pls=['04','06','07','09','10','13','14','17','18','08'];}
  var push=phase==='in'?(team==='A'?16:-16):0;
  function col(x,ys,names){ys.forEach(function(y,i){pts.push({x:x,y:y,lab:names[i]});});}
  if(team==='A'){col(34+push,[22,48,80,106],[pls[0],pls[1],pls[2],pls[3]]);col(70+push,[34,64,94],[pls[4],pls[5],pls[6]]);col(96+push,[30,64,98],[pls[7],pls[8],pls[9]]);}
  else{col(166+push,[22,48,80,106],[pls[0],pls[1],pls[2],pls[3]]);col(130+push,[34,64,94],[pls[4],pls[5],pls[6]]);col(104+push,[30,64,98],[pls[7],pls[8],pls[9]]);}
  return pts;
}
/* 11v11 is its own picture (added for Biomechanics + Tactical): a goalkeeper on each side and the shape scaled to the
   75 × 55 m pitch (lengths × 75/60, widths × 55/45 of the 10v10 numbers on 60 × 45 m). Same order as formation10,
   so the shape outline still joins back line and front line: 0-3 back four, 4-6 midfield, 7-9 front three, 10 the keeper */
var SHAPE10={A:{out:[26.1,31.4,9.9,10.6,4.1],in:[31.1,35.5,11.3,13.1,8.0]},B:{out:[26.2,30.8,9.7,10.6,4.5],in:[30.8,37.0,11.9,12.0,7.2]}};
var SHAPE11=(function(){ var o={}; ['A','B'].forEach(function(t){ o[t]={}; ['out','in'].forEach(function(ph){ o[t][ph]=SHAPE10[t][ph].map(function(v,i){ return Math.round(v*(i===1||i===4?55/45:75/60)*10)/10; }); }); }); return o; })();
function shapeOf(team,phase){ return (state.tacDrill==='11v11'?SHAPE11:SHAPE10)[team][phase]; }
function formation11(team,phase){
  var m=SHAPE11[team][phase], W=m[1], DM=m[2], back=phase==='in'?15:9, L=26,   /* drawn like the 10v10: each team in its own half, front line near halfway */ X=function(x){ return +(3+(team==='A'?x:75-x)*194/75).toFixed(1); }, Y=function(y){ return +(3+y*122/55).toFixed(1); };
  var pls=team==='A'?['01','02','03','05','11','08','12','15','16','19']:['04','06','07','09','10','13','14','17','18','08'], pts=[];
  function col(x,span,ys,names){ ys.forEach(function(f,i){ pts.push({x:X(x),y:Y(27.5+f*span/2),lab:names[i]}); }); }
  col(back,W*0.9,[-1,-1/3,1/3,1],pls.slice(0,4)); col(back+DM,W*0.7,[-1,0,1],pls.slice(4,7)); col(back+L,W,[-1,0,1],pls.slice(7,10));
  pts.push({x:X(4),y:Y(27.5),lab:'GK'});
  return pts;
}
function formation(team,phase){ return state.tacDrill==='11v11' ? formation11(team,phase) : formation10(team,phase); }
function pitchMap(phase){
  var W=200,H=128;
  var cx=W/2, cy=H/2;
  var lines='<rect class="pfield" x="3" y="3" width="'+(W-6)+'" height="'+(H-6)+'" rx="3"/>'
    +'<line class="line" x1="'+cx+'" y1="3" x2="'+cx+'" y2="'+(H-3)+'"/>'
    +'<circle class="line" cx="'+cx+'" cy="'+cy+'" r="16"/><circle class="linedot" cx="'+cx+'" cy="'+cy+'" r="1.2"/>'
    +'<rect class="line" x="3" y="'+(cy-28)+'" width="30" height="56"/><rect class="line" x="3" y="'+(cy-15)+'" width="12" height="30"/><circle class="linedot" cx="21" cy="'+cy+'" r="1.2"/>'
    +'<rect class="line" x="'+(W-33)+'" y="'+(cy-28)+'" width="30" height="56"/><rect class="line" x="'+(W-15)+'" y="'+(cy-15)+'" width="12" height="30"/><circle class="linedot" cx="'+(W-21)+'" cy="'+cy+'" r="1.2"/>';
  function dots(team){ var pts=formation(team,phase); var col=team==='A'?'var(--teamA)':'var(--teamB)'; var hull=[pts[0],pts[7],pts[9],pts[3]]; var poly='<polygon class="shape'+(team==='B'?' shapeB':'')+'" points="'+hull.map(function(p){return p.x+','+p.y;}).join(' ')+'"/>'; var d=pts.map(function(p){return '<circle class="pdot" cx="'+p.x+'" cy="'+p.y+'" r="6.5" fill="'+col+'"/><text class="plab" x="'+p.x+'" y="'+p.y+'">'+(isNaN(+p.lab)?p.lab:+p.lab)+'</text>';}).join(''); return poly+d; }
  return '<svg class="pitch pitchfield" viewBox="0 0 '+W+' '+H+'">'+lines+dots('A')+dots('B')+'</svg>';
}
function backlineChart(){
  var W=320,H=318,pad=22; var A=[20,24,31,27,22,28,25,30,23],B=[22,26,24,28,23,25,27,24,26]; var labs=['0-3','3-6','6-9','9-12','12-15','15-18','18-21','21-24','24-27']; var ymin=10,ymax=35;
  function X(i){return pad+i*((W-pad-6)/(A.length-1));} function Y(v){return (H-18)-(v-ymin)/(ymax-ymin)*(H-18-6);} function path(arr){return arr.map(function(v,i){return (i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);}).join(' ');}
  var grid=''; [15,20,25,30].forEach(function(g){grid+='<line class="grid" x1="'+pad+'" y1="'+Y(g)+'" x2="'+(W-6)+'" y2="'+Y(g)+'"/><text x="2" y="'+(Y(g)+3)+'">'+g+'</text>';});
  var lines='<path class="la" d="'+path(A)+'"/>'+A.map(function(v,i){return '<circle class="lad" cx="'+X(i)+'" cy="'+Y(v)+'" r="2.5"/>';}).join('')+'<path class="lb" d="'+path(B)+'"/>'+B.map(function(v,i){return '<circle class="lbd" cx="'+X(i)+'" cy="'+Y(v)+'" r="2.5"/>';}).join('');
  var xl=labs.map(function(l,i){ if(i%2!==0) return ''; var anc=i===0?'start':(i===labs.length-1?'end':'middle'); return '<text x="'+X(i)+'" y="'+(H-4)+'" text-anchor="'+anc+'">'+l+'</text>'; }).join('');
  var bw=(W-pad-6)/(A.length-1);
  var guide='<line class="lc-guide" y1="6" y2="'+(H-18)+'" style="display:none"/>';
  var hdots='<circle class="lc-hdot la" r="4" style="display:none"/><circle class="lc-hdot lb" r="4" style="display:none"/>';
  var tip='<g class="lc-tip" style="display:none"><rect class="lc-tipbg" rx="4" height="30"/><text class="lc-tipt"></text><text class="lc-tipa"></text><text class="lc-tipb"></text></g>';
  var zones=labs.map(function(l,i){var cx=X(i);return '<rect class="lc-zone" x="'+(cx-bw/2).toFixed(1)+'" y="6" width="'+bw.toFixed(1)+'" height="'+(H-24)+'" fill="transparent" data-cx="'+cx.toFixed(1)+'" data-t="'+l+'" data-a="'+A[i]+'" data-b="'+B[i]+'" data-ya="'+Y(A[i]).toFixed(1)+'" data-yb="'+Y(B[i]).toFixed(1)+'"/>';}).join('');
  return '<svg class="linechart" viewBox="0 0 '+W+' '+H+'"><line class="axis" x1="'+pad+'" y1="6" x2="'+pad+'" y2="'+(H-18)+'"/><line class="axis" x1="'+pad+'" y1="'+(H-18)+'" x2="'+(W-6)+'" y2="'+(H-18)+'"/>'+grid+lines+xl+guide+hdots+tip+zones+'</svg>';
}
/* ---- the review room itself: video, tactical view, passages, then what it means for the weekend ---- */
function tacticalReview(){
  var d=tacData(), lens=tacLensObj();
  if(state.tacPassage>=d.passages.length) state.tacPassage=1;
  var cur=d.passages[state.tacPassage]||d.passages[0];
  var np=d.passages.length;
  var tCur=np>1? state.tacPassage/(np-1) : 1;
  var tPrev=np>1? Math.max(0,state.tacPassage-1)/(np-1) : 0;
  var scene=tacScene(tCur);
  /* derive all time controls from this drill's sequence + passages */
  function tsec(t){ var p=String(t).split(':'); return (+p[0])*60+(+p[1]); }
  function tlab(s){ s=Math.max(0,Math.round(s)); var m=Math.floor(s/60); return (m<10?'0':'')+m+':'+((s%60)<10?'0':'')+(s%60); }
  var seqS=(d.seq&&d.seq.secs)||23, seqL=(d.seq&&d.seq.total)||tlab(seqS);
  var curS=tsec(cur.t), curPct=Math.round(curS/seqS*100);
  var nextS=(state.tacPassage+1<d.passages.length)?tsec(d.passages[state.tacPassage+1].t):seqS;
  var refS=(state.tacPassage>0)?tsec(d.passages[state.tacPassage-1].t):0;
  var head='';
  var obj='<div class="tr-obj"><span class="eyebrow">Objective</span><span class="tr-objtext">'+d.objective+'</span><span class="tr-obji" data-toast="Drill objective · set in the session plan"><i data-lucide="info"></i></span></div>';

  /* video column */
  var transport='<div class="tr-transport"><span class="ic" data-play><i data-lucide="play"></i></span>'
    +'<span class="ic" data-play><i data-lucide="rotate-ccw"></i>3s</span><span class="ic" data-play>3s<i data-lucide="rotate-cw"></i></span>'
    +'<span class="time">'+tlab(curS)+' / '+seqL+'</span><span class="tr-pill sp" data-toast="Playback speed">1× <i data-lucide="chevron-down"></i></span>'
    +'<span class="tr-pill" data-toast="Loop the passage"><i data-lucide="repeat"></i>Loop</span><span class="ic" data-play><i data-lucide="maximize"></i></span></div>';
  var axis=['00:00'].concat(d.passages.slice(1).map(function(p){return p.t;})).concat([seqL]);
  var timeline='<div class="tr-tl"><div class="tl-h"><span class="tl-t">Sequence timeline</span><span class="tl-s">'+d.passages.length+' passages · '+seqS+' s</span></div>'
    +'<div class="tr-track"><div class="fill" style="width:'+curPct+'%"></div><div class="tr-pin" style="left:'+curPct+'%"></div>'
    + d.passages.map(function(p,i){ return '<span class="tr-seg'+(i===state.tacPassage?' on':'')+'" data-tacpassage="'+i+'" style="left:'+Math.round(tsec(p.t)/seqS*100)+'%"></span>'; }).join('')
    +'</div><div class="tr-tlx">'+axis.map(function(a){return '<span>'+a+'</span>';}).join('')+'</div></div>';
  var video='<div class="pcard"><div class="tr-video"><img class="tr-field" src="frames/'+(cur.img||'session_recap.jpg')+'" alt="" loading="lazy" onerror="this.style.display=\'none\'">'
    +'<span class="tr-chip l"><span class="dot"></span>Overhead view</span><span class="tr-chip r">'+cur.tag+'</span>'
    +'<button class="playbtn lg" data-play><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>'
    +'<span class="tr-vcap">'+cur.title+'<span class="seg">'+cur.t+' — '+tlab(nextS)+'</span></span></div>'
    + transport + timeline + '</div>';

  /* tactical panel */
  var lenstabs='<div class="seg2 tr-lenses" style="margin-bottom:4px">'+TACLENS.map(function(l){ return '<button data-taclens="'+l.k+'"'+(l.k===state.tacLens?' class="active"':'')+'>'+l.name+'</button>'; }).join('')+'</div>';
  var fopts=d.focus||[{v:'A',l:'Team A'}];
  if(!fopts.some(function(o){return o.v===state.tacFocus;})) state.tacFocus=fopts[0].v;
  var focus='<div class="tr-focusrow"><span class="l">Focus</span><select data-tacfocus>'
    + fopts.map(function(o){ return '<option value="'+o.v+'"'+(o.v===state.tacFocus?' selected':'')+'>'+o.l+'</option>'; }).join('')
    +'</select></div>';
  var chk=function(on,attr,label){ return '<span class="tr-chk'+(on?' on':'')+'" '+attr+'><span class="box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l4 4L19 7"/></svg></span>'+label+'</span>'; };
  var legend;
  if(state.tacLens==='heatmap'){
    legend='<div class="tr-legend"><span class="tr-scale"><span>Less</span><i class="tr-scalebar"></i><span>More</span></span><span class="tr-legnote">Time spent in each area · this passage</span></div>';
  } else if(state.tacLens==='shots'){
    legend='<div class="tr-legend"><span class="tr-legnote">'+(scene.conv?scene.conv.label+' · ':'')+'attacking goal to the right →</span></div>';
  } else {
    var key='<span class="k"><span class="sw" style="background:var(--atlas-blue)"></span>Team A</span><span class="k"><span class="sw" style="background:var(--atlas-coral)"></span>Team B</span><span class="k"><span class="sw ball"></span>Ball</span><span class="sp"></span>';
    var tg='';
    if(state.tacLens==='movement') tg+=chk(state.tacTrails,'data-tactrails','Trails');
    if(state.tacLens==='shape'||state.tacLens==='movement'||state.tacLens==='passing') tg+=chk(state.tacGuides,'data-tacguides','Passing guides');
    legend='<div class="tr-legend">'+key+tg+'</div>';
  }
  var cmp='';
  if(state.tacCompare){
    cmp='<div class="tr-cmpbar"><span class="tr-chk on" data-taccompare><span class="box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l4 4L19 7"/></svg></span>Compare with '+tlab(refS)+'.0</span><span class="cnl" data-toast="Reference frame set" style="font-size:12px;font-weight:600;color:var(--color-primary-text);cursor:pointer">Set this frame as reference</span></div>'
      +'<div class="tr-cmp"><div class="tr-cmpcell">'+tacMini(tPrev,false)+'<div class="cap">Reference · '+tlab(refS)+'.0</div></div><div class="tr-cmpcell">'+tacMini(tCur,true)+'<div class="cap">Current · '+tlab(curS)+'.0</div></div></div>'
      +'<div class="tr-cmpfoot"><span>Team A · dashed: reference · solid: current</span><button class="btn primary" data-play style="height:32px"><i data-lucide="bookmark"></i>Save evidence frame</button></div>';
  } else {
    cmp='<div class="tr-cmpbar"><span class="tr-chk" data-taccompare><span class="box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l4 4L19 7"/></svg></span>Compare with a reference frame</span><span></span></div>';
  }
  var panel='<div class="pcard"><div class="tr-tphead"><div><div class="t">Tactical view</div><div class="s">Linked to video · '+tlab(curS)+'.0</div></div><span class="fs" data-toast="Full-screen tactical view"><i data-lucide="maximize-2"></i></span></div>'
    + lenstabs + focus + '<div class="tr-tpdesc">'+lens.desc+'</div>'
    + '<div class="tr-pitchbox">'+tacPitch(state.tacLens,tCur,tPrev)+'<div class="tr-pdir">'+scene.attack+'</div></div>'
    + legend + cmp + '</div>';

  /* review passages */
  var passages='<div class="tr-passages"><div class="tr-dechead"><h3>Review passages</h3><span class="s">'+d.passages.length+' in this sequence</span></div>'
    +'<div class="seg2" style="margin:10px 0 14px"><button class="active">All '+d.passages.length+'</button><button data-toast="Saved passages">Saved 0</button><button data-toast="To-review passages">To review 1</button></div>'
    +'<div class="tr-pgrid">'+d.passages.map(function(p,i){
      return '<div class="tr-pcard'+(i===state.tacPassage?' on':'')+'" data-tacpassage="'+i+'"><div class="ph"><span class="tm">'+p.t+'</span><span class="tag">'+p.tag+'</span></div><div class="pt">'+p.title+'</div><div class="pd">'+p.desc+'</div>'
       +'<div class="tr-pacts"><button class="tr-abtn pri" data-play><i data-lucide="play"></i>Replay</button><button class="tr-abtn" data-toast="Passage saved"><i data-lucide="plus"></i>Save</button><button class="tr-abtn" data-toast="Add a note"><i data-lucide="message-square"></i>Note</button></div></div>';
    }).join('')+'</div></div>';

  /* decision layer */
  var v=d.verdict;
  var verdict='<div class="tr-dechead" style="margin-top:28px"><h3>What this means for the weekend</h3><span class="s">Performance read · act on it</span></div>'
    +'<div class="tr-verdict"><div class="vl">'+v.head+'</div><div class="vb">'+v.body+'</div>'
    +'<div class="tr-vmetrics">'+v.metrics.map(function(m){ return '<div class="m"><div class="mv'+(m.cls?' '+m.cls:'')+'">'+uw(m.v)+'</div><div class="ml">'+m.l+'</div></div>'; }).join('')+'</div></div>';
  var decisions='<div class="tr-decgrid">'+d.decisions.map(function(x){
    return '<div class="tr-dec"><div class="dh"><span class="di"><i data-lucide="'+x.ic+'"></i></span><span class="dk">'+x.k+'</span></div><div class="dt">'+x.title+'</div><div class="dw">'+x.why+'</div><div class="df"><span class="tr-tag '+x.tagc+'">'+x.tag+'</span><span class="dcta" data-toast="'+x.cta+'">'+x.cta+' <i data-lucide="arrow-right"></i></span></div></div>';
  }).join('')+'</div>';

  /* who-begins recommendation */
  var xi='';
  if(d.startxi){ var sx=d.startxi;
    xi='<div class="tr-xi"><div class="xi-head"><span class="di"><i data-lucide="clipboard-list"></i></span><div><div class="xi-t">Who begins at the weekend</div><div class="xi-c">'+sx.call+'</div></div><button class="btn primary" data-toast="Open Start-XI planner" style="margin-left:auto;align-self:center"><i data-lucide="users"></i>Build Start XI</button></div>'
      +'<div class="xi-grid">'+sx.items.map(function(it){ return '<div class="xi-item"><span class="tr-tag '+it.tagc+'">'+it.tag+'</span><div class="xi-who">'+it.who+'</div><div class="xi-why">'+it.why+'</div></div>'; }).join('')+'</div></div>';
  }

  return head + '<div class="hero-grid">'+video+panel+'</div>' + passages + verdict + decisions + xi;
}

