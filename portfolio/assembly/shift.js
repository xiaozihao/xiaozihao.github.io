(async()=>{
 const scene=document.querySelector('.assembly'),canvas=scene.querySelector('canvas'),photo=scene.querySelector('img'),bay=new Image(),port=scene.querySelector('.viewport'),pad=scene.querySelector('.panorama'),[play,zoom]=scene.querySelectorAll('button')
 bay.src=scene.dataset.bay
 const g=canvas.getContext('2d',{alpha:false}),W=2172,H=724,{sin,cos,PI,abs,sqrt,atan2,min,max}=Math,TAU=PI*2,clamp=x=>max(0,min(1,x)),ease=x=>.5-.5*cos(PI*clamp(x)),wave=(t,p,offset=0)=>sin(TAU*t/p+offset),sweep=(t,p,o=0)=>2*ease(.5+.75*wave(t,p,o))-1
 await Promise.all([photo.decode(),bay.decode()])
 const sprites=new Map()
 function part(coords,px=0,py=0,angle=0,dx=0,dy=0){
   if(!sprites.has(coords)){
    const xy=coords.split(' ').map(Number),xs=xy.filter((_,i)=>!(i%2)),ys=xy.filter((_,i)=>i%2),x=min(...xs)-1,y=min(...ys)-1
    const b=document.createElement('canvas'); b.width=max(...xs)-x+2;b.height=max(...ys)-y+2
    const c=b.getContext('2d'); c.translate(-x,-y);c.beginPath()
    for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
    c.closePath();c.clip();c.drawImage(photo,0,0); sprites.set(coords,{b,x,y})
   }
   const {b,x,y}=sprites.get(coords)
   g.save();g.translate(px+dx,py+dy);if(angle)g.rotate(angle);g.drawImage(b,x-px,y-py);g.restore()
 }
 function line(col,width,...xy){g.strokeStyle=col;g.lineWidth=width;g.beginPath();for(let i=0;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);g.stroke()}
 function oval(x,y,w,h,c,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill()}
 function lamp(x,y,r,color,a=1){
   if(a<=0)return
   const light=g.createRadialGradient(x,y,0,x,y,r);light.addColorStop(0,'#ffffff');light.addColorStop(.12,color);light.addColorStop(1,color+'00')
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=min(1,a);g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
 }
 const amber='#ff830d',cyan='#46d9ff',lime='#cbf938'
 function wheel(x,y,r,d){
   for(let i=0;i<4;i++){let a=TAU*i/4+d/r;oval(x+cos(a)*r*.53,y+sin(a)*r*.8,1,1.3,'#d4a792b0')}
 }
 function move(x,y,fn){g.save();g.translate(x,y);fn();g.restore()}
 function piston(x,y,u,v,r=9,c='#ce9134'){
  line('#1a1026',r+4,x,y,u,v);line(c,r,x,y,u,v);line('#ffeaca90',r*.18,x-1,y-r*.28,u-1,v-r*.28)
 }
 function pin(x,y,r=8){oval(x,y,r+2,r+2,'#210f2c');oval(x,y,r,r,'#966683');oval(x,y,r*.72,r*.72,'#371e46');oval(x-1,y-1,r*.34,r*.34,'#ffdeaa')}
 function joint(x,y,u,v,l,m,side){
   const a=u-x,b=v-y,d=Math.hypot(a,b),q=(l*l-m*m+d*d)/(2*d),h=sqrt(max(0,l*l-q*q))*side
   return [x+(a*q-b*h)/d,y+(b*q+a*h)/d]
 }
 function traffic(t){
  const x=21*wave(t,17),h=33*sweep(t,12,.5)
  move(x,x*.24,()=>{
   oval(185,261,83,21,'#11081ea1',.14)
   part('94 245 132 230 134 219 142 217 143 212 164 213 194 204 232 211 234 225 249 226 254 234 251 253 243 260 208 269 197 279 181 278 134 270 127 265 93 264')
   const [a,b]=joint(174,223,237,119+h,68,88,-1)
   piston(174,223,a,b,14,'#ac829c');piston(a,b,237,119+h,15,'#e2b8b4');pin(a,b);pin(174,223)
   part('220 77 248 68 258 74 265 66 275 69 275 82 292 86 291 121 263 132 246 129 238 115 223 113',235,117,0,0,h)
   wheel(191,264,8,x);lamp(139,222,9,amber,.45+.4*wave(t,1.2))
  })
  const f=44*sweep(t,9.3,-.3)+17
  move(f,.25*f,()=>{
   oval(390,263,101,22,'#14092492',.17)
   part('308 234 309 209 316 202 334 198 340 163 356 156 365 156 390 164 396 174 400 164 405 175 413 175 416 210 395 223 396 271 386 278 375 276 369 268 321 263 311 255')
   line("#241833",5,391,272-11+11*sweep(t,6.35,1.2),435,281-11+11*sweep(t,6.35,1.2))
   part('393 219 432 205 484 218 486 264 490 271 447 287 391 274',0,0,0,0,-11+11*sweep(t,6.35,1.2))
   wheel(380,264,8,f);wheel(322,249,7,f);lamp(400,170,20,amber,.48+.52*wave(t,.77))
  })
  const k=85*sweep(t,8.7,2.9)-40
  move(k,.24*k,()=>{
    oval(392,352,114,24,'#130820a8',.29)
    part('293 311 333 294 354 281 378 285 403 303 421 301 447 306 465 319 502 336 508 346 504 365 460 384 435 384 416 375 306 340 294 330')
    wheel(414,369,5,k);lamp(444,369,20,lime,.62);lamp(503,354,10,lime,.8)
  })
  const d=144*sweep(t,12,3.19)+81
  move(d,.285*d,()=>{
    oval(2006,432,121,22,'#170b2799',.3)
    part('1894 388 1900 366 1917 356 1920 349 1956 335 1988 345 1993 377 2017 384 2032 372 2042 375 2042 391 2025 405 1996 418 1989 430 1971 437 1956 435 1947 423 1908 413 1895 397')
    line('#302238',6,1983,418,2010,425)
    part('1988 415 2022 404 2027 393 2070 383 2104 397 2106 414 2123 423 2120 437 2105 446 2098 454 2074 458 2055 468 2033 466 2023 450 1986 430',1988,417,.022*wave(t,7))
    wheel(1913,405,7,d);wheel(1964,424,7,d);wheel(2038,456,7,d);lamp(1899,386,21,'#ffc865',.76)
  })
 }
 function hoist(t){
  const d=14*sweep(t,13),h=9+26*sweep(t,10,-1.25),s=.035*wave(t,3.9),drop=22*(sweep(t,10,-1.25)-1)
  move(d,h,()=>{
   for(const x of [674,683,697,704])line('#241325',3,x-d,78-h,x,125)
   part('660 111 691 108 709 112 712 123 700 148 704 159 699 171 683 174 671 165 675 145 659 134')
   g.save();g.translate(687,160);g.rotate(s);g.translate(-687,-160+drop)
   for(const [x,y] of [[636,225],[747,262]]){line('#261326',5,686,158-drop,x,y);line('#d69938',2,686,158-drop,x,y)}
   part('576 218 589 207 632 219 702 239 760 267 791 296 805 351 786 371 745 363 706 352 687 366 669 361 620 331 613 301 601 309 592 291')
   line('#311435',5,686,159-drop,692,290);line('#ecb646',2,685,159-drop,691,290);pin(691,291,4);g.restore()
  })
  const a=.53*sweep(t,5,-.9)
  part('566 377 571 365 566 361 570 350 582 348 588 356 585 368 591 380 591 406 589 435 597 441 595 446 582 446 576 441 575 453 565 452 565 427 568 404 562 387')
  part('581 371 603 365 616 353 621 358 610 371 588 383 582 382',584,376,a)
  const u=584+34*cos(a)+19*sin(a),v=376+34*sin(a)-19*cos(a)
  line('#ff640c',5,u,v,u+9+10*sin(-a),v-21);line('#fffdb8',2,u,v,u+9+10*sin(-a),v-21);lamp(u+8,v-16,16,amber,.86)
  const up=-12+38*sweep(t,11,1.7)
  part('863 356 865 333 904 318 959 328 964 342 946 344 941 356 920 373 887 362')
  for(let i=0;i<3;i++){
    const y=335-i*(83-up)/3,Y=335-(i+1)*(83-up)/3
    piston(888,y,952,Y,7,'#725071');piston(952,y,888,Y,7,'#a68694');pin(920,(Y+y)/2,4)
  }
  part('858 187 886 180 886 162 897 149 894 140 901 133 912 134 917 145 911 152 924 171 941 155 953 163 953 181 983 196 986 251 920 273 859 242',0,0,0,0,up)
  lamp(939,168+up,11,lime,.5+.44*wave(t,1.5))
 }
 function sparks(t,x,y,strength,scale=1){
   if(strength<=0)return
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=strength
   for(let i=0;i<33;i++){
    let p=(t*3.2+i*.618)%1,a=4.62+1.45*sin(73*i),v=(35+38*(sin(15*i)**2))*scale
    let dx=v*p*cos(a),dy=v*p*sin(a)+44*p*p*scale
    g.globalAlpha=(1-p)*strength
    line(i%2?'#ffc148':'#ff7719',i%4?1.45:2,x+dx*.83,y+dy*.82,x+dx,y+dy)
   }
   g.restore();lamp(x,y,scale*(49+13*wave(t,.053)),amber,strength);lamp(x,y,19*scale,'#ffffad',strength)
 }
 function robot(x,y,u,v,l,m,tone,sign){
   const [ex,ey]=joint(x,y,u,v,l,m,sign)
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(ex+25,ey-51,u,v);g.strokeStyle='#23162b';g.lineWidth=4;g.stroke()
   for(const [a,b,c,d] of [[x,y,ex,ey],[ex,ey,u,v]]){
    piston(a,b,c,d,15,tone)
    line('#341d3d',3,a+(c-a)*.23,b+(d-b)*.23,a+(c-a)*.57,b+(d-b)*.57)
    line('#fdd8ae',1.2,a+(c-a)*.32,b+(d-b)*.32,a+(c-a)*.61,b+(d-b)*.61)
   }
   pin(x,y,9);pin(ex,ey,8);pin(u,v,7)
 }
 function machines(t){
  const p=(t%6.6)/6.6,r=ease((p-.1)/.56)-ease((p-.75)/.2),lift=1-ease(p/.12)+ease((p-.68)/.14)
  const x=1443+65*r,y=235-4*sin(r*PI)-53*lift,arc=ease((p-.12)/.04)-ease((p-.65)/.04)
  part('1555 243 1566 239 1564 223 1578 208 1595 218 1600 236 1627 252 1623 277 1586 282 1555 267')
  piston(1586,234,1575,187,19,'#c37916')
  robot(1575,187,x+6,y-42,66,72,'#ea9c26',1)
  pin(1586,234,11)
  piston(x+6,y-42,x+1,y-15,9,'#70516d')
  piston(x+5,y-38,x+3,y-26,15,'#4d364c')
  line('#ffba3e',4,x+1,y-16,x,y);line('#fffed4',1.8,x+1,y-16,x,y)
  sparks(t,x,y,arc)
  const a=1180+29*wave(t,6.3),b=126+11*wave(t,3.15)
  robot(1331,126,a+27,b-29,83,80,'#dbbdd5',1)
  piston(a+27,b-29,a,b,6,'#a98d9e');lamp(a,b,16,cyan,.85)
  const z=1072+47*sin(t*1.8),q=137+27*cos(t*1.8)
  line('#7effff97',1.6,a,b,z,q);lamp(z,q,22,cyan,.8);lamp(1108,137,81,cyan,.17+.13*wave(t,3.5))
  for(let i=0;i<12;i++){let f=t*.91+i*1.7;lamp(1106+55*sin(f),139+23*cos(i*21+t*.74),6,cyan,.64+.34*sin(5*f))}
  for(const [X,Y] of [[1143,261],[1195,250],[1349,577]])lamp(X,Y,X>1250?59:29,lime,.34+.22*sin(4*t))
 }
 function crew(t){
  // Seat, shoulders, helmet, the two control sticks and the mechanic across the coaming.
  part('1225 455 1228 437 1246 425 1277 424 1289 444 1290 469 1305 474 1320 470 1345 505 1325 511 1310 490 1299 493 1311 516 1298 521 1280 498 1262 507 1244 484 1233 479')
  const glance=.218*sweep(t,4.7,-1.4),drive=.25*sweep(t,3.3,.2)
  part('1238 424 1230 411 1234 394 1247 385 1261 386 1270 396 1272 410 1265 426 1256 431',1254,428,glance,2*sin(t*2),1.8*cos(t*2))
  line('#191228',7,1327,479,1328-18*sin(drive),455+39*sin(drive))
  part('1281 430 1289 432 1301 447 1314 447 1326 442 1334 447 1335 458 1325 465 1314 461 1299 464 1287 455',1285,437,drive)
  line('#1f122a',6,1263,495,1259,475+23*drive)
  part('1225 440 1235 437 1245 444 1249 464 1260 465 1267 474 1260 486 1238 482 1228 474',1233,446,-drive*.72)
  const lean=.092*sweep(t,4.1,1.7)
  part('1412 430 1438 398 1462 402 1481 447 1473 456 1458 451 1446 431 1422 455 1429 485 1423 505 1392 505 1393 495 1403 486 1394 454')
  move(1441,420,()=>{
    g.rotate(lean);g.translate(-1441,-420)
    part('1399 393 1405 377 1418 372 1448 383 1465 402 1447 427 1420 416')
    part('1384 384 1382 371 1390 363 1401 361 1411 372 1407 385 1394 393',1405,387,-.14*sin(t*2.9))
    part('1414 382 1424 387 1428 395 1412 415 1399 421 1369 428 1366 420 1396 409',1418,391,.12*wave(t,2.05))
  })
  for(const [x,y] of [[1303,394],[1349,413],[1191,417]]){
    lamp(x,y,26,lime,.21+.18*sin(t*4+x))
    line('#ffff7080',2,x,y,x+10*sin(3*t+x),y+10*cos(3*t+x))
  }
  part('695 459 704 432 729 429 758 462 750 475 736 470 713 450 708 464')
  part('696 436 701 407 710 390 730 379 733 368 742 367 751 374 750 389 742 394 745 406 759 409 756 418 731 419 722 434',712,433,.135*wave(t,2.45))
  part('805 392 815 376 808 371 820 349 812 339 816 326 828 325 837 333 832 343 846 347 857 367 854 384',835,385,.147*wave(t,3.2))
  part('792 674 808 644 825 633 844 676 830 683 818 696 810 690 815 668 805 678')
  part('799 647 805 619 814 605 830 605 833 595 845 594 852 601 849 615 837 619 843 636 865 646 884 651 881 660 840 649 824 655',812,648,.085*sin(t*5))
  sparks(t,881,655+6*sin(t*5),max(0,1.5*wave(t,2.45,2)-.5),.53)
  part('594 592 600 579 622 578 632 616 624 674 607 674 601 664 589 666',611,659,.028*sin(t*1.8))
  part('594 605 597 576 609 565 612 555 624 552 633 560 628 573 632 583 642 565 650 576 632 607 615 605',608,600,.117*sin(t*2.9))
  part('1359 240 1364 193 1373 187 1373 173 1384 166 1395 174 1395 185 1387 193 1395 206 1408 201 1411 209 1396 219 1393 234',1373,235,.10*sin(t*3.1))
  part('1503 129 1506 104 1516 112 1525 100 1518 89 1523 78 1534 78 1541 88 1541 97 1550 108 1557 144 1530 130',1539,135,.127*wave(t,3.1))
  part('1618 309 1623 282 1631 270 1649 267 1661 300 1650 303 1640 290 1632 311')
  part('1608 263 1612 252 1622 256 1622 235 1629 227 1640 231 1645 244 1657 254 1653 275 1630 280',1642,274,.176*wave(t,2.6))
  part('1523 624 1539 604 1543 596 1541 583 1552 575 1562 579 1564 590 1584 603 1599 630 1610 662 1586 658 1569 642 1548 635 1533 640',1582,639,.074*sin(t*4.6))
  part('1850 607 1866 575 1864 546 1886 540 1890 599 1880 603 1874 582 1867 610')
  part('1841 536 1846 528 1856 531 1868 513 1861 499 1866 487 1878 486 1886 496 1881 506 1890 516 1887 543 1867 550',1877,544,.125*wave(t,3.6))
  part('2054 580 2076 562 2074 545 2080 536 2093 535 2102 556 2109 578 2100 608 2083 599 2071 604 2070 587',2089,600,.129*wave(t,3.22))
  part('1790 217 1801 149 1813 145 1826 177 1818 209 1811 209 1810 185 1801 224')
  part('1798 150 1800 126 1813 120 1811 110 1821 103 1833 110 1829 123 1845 137 1840 146 1828 142 1824 153',1816,150,.143*wave(t,2.9))
  part('2021 335 2027 282 2049 277 2052 330 2041 330 2037 308 2035 336')
  part('2010 257 2018 247 2030 253 2035 236 2049 235 2053 247 2063 250 2061 267 2054 266 2051 286 2027 285 2026 271 2016 272',2037,281,.13*sin(4*t))
  line('#ffd699',2,2057,254,2054+5*sin(4*t),241)
  lamp(2055,242,14,amber,max(0,cos(t*6)))
 }
 function lab(t){
  part('111 627 115 618 136 619 151 591 151 559 174 550 180 572 194 593 197 601 168 615 167 658 130 645',157,637,.063*sin(t*2.2))
  part('182 565 212 559 224 534 230 516 241 513 254 521 252 538 266 552 248 590 242 617 209 597 220 581',240,590,.087*sin(t*2.8))
  part('270 542 275 535 296 530 307 508 303 490 311 478 326 479 330 503 346 518 326 536 315 569 286 553',312,553,.08*wave(t,2.8))
  part('337 507 356 501 369 480 370 461 385 456 398 467 408 490 391 500 373 528',378,516,.084*wave(t,3.5))
  for(let i=0;i<3;i++){
   let x=282+53*(t*.72+i*.27)%53,y=422+i*27-.14*(x-282)
   lamp(x,y,10,lime,.53);line('#fffe88',1.5,x-4,y,x,y-6,x+2,y+3)
  }
  lamp(117+41*sin(t*2.1),469+20*cos(t*2.1),20,cyan,.55)
 }

 g.lineCap='round';g.lineJoin='round'
 function draw(t){
  g.drawImage(bay,0,0)
  // A section of the same floor sits behind the rising work platform.
  g.save();g.beginPath();g.moveTo(854,183);g.lineTo(941,158);g.lineTo(986,194);g.lineTo(987,251);g.lineTo(919,276);g.lineTo(855,243);g.closePath();g.clip()
  g.drawImage(bay,632,207,138,121,852,156,138,121);g.restore()
  traffic(t);hoist(t);machines(t);crew(t);lab(t)
 }
 let t=1.8,last=0,id=0,seen=true,tour=true
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let paused=motion.matches,large=false
 function step(now){
  if(now-last>=32){t+=last?min(.09,(now-last)/1000):0;last=now;draw(t);if(tour&&!large&&port.scrollWidth>port.clientWidth+5){const p=(t-1.8)%32;center(.562-.315*ease((p-2)/7)+.516*ease((p-11)/12)-.201*ease((p-25)/5))}}
  id=requestAnimationFrame(step)
 }
 function setBtn(btn,label){btn.title=label;btn.setAttribute('aria-label',label)}
 function sync(){
   cancelAnimationFrame(id);last=0
   if(!paused&&seen&&!document.hidden)id=requestAnimationFrame(step)
   scene.classList.toggle('paused',paused);setBtn(play,paused?play.dataset.go:play.dataset.hold)
 }
 function center(x=.562,y=.52){
   port.scrollLeft=pad.offsetWidth*x-port.clientWidth*.5
   port.scrollTop=pad.offsetHeight*y-port.clientHeight*.5
 }
 function magnify(x,y){
   tour=false;large=!large;scene.classList.toggle('big',large);center(x,y)
   setBtn(zoom,large?zoom.dataset.out:zoom.dataset.in)
 }
 zoom.onclick=()=>magnify()
 play.onclick=()=>{paused=!paused;sync()}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&large)magnify()})
 port.ondblclick=e=>{const b=pad.getBoundingClientRect();magnify((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)}
 let drag
 port.addEventListener("wheel",e=>{if(abs(e.deltaX)>0)tour=false},{passive:true})
 port.addEventListener('pointerdown',e=>{
   tour=false;if(e.pointerType!=='mouse'||port.scrollWidth<=port.clientWidth+4)return
   port.setPointerCapture(e.pointerId);drag=[port.scrollLeft+e.clientX,port.scrollTop+e.clientY]
 })
 port.onpointermove=e=>{if(drag){port.scrollLeft=drag[0]-e.clientX;port.scrollTop=drag[1]-e.clientY}}
 port.onlostpointercapture=()=>{drag=null}
 window.addEventListener('resize',()=>center())
 motion.addEventListener('change',()=>{paused=motion.matches;sync()})
 document.addEventListener('visibilitychange',sync)
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;sync()}).observe(scene)
 draw(t);scene.classList.add('running');center();sync()
})()
