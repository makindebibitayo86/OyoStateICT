/* Christmas hats on the logos, 1 December to 2 January only. To switch off, set ON to false. */
(function(){
  const ON=true,d=new Date();
  if(!ON||!(d.getMonth()===11||(d.getMonth()===0&&d.getDate()<=2)))return;
  const HAT='<svg xmlns="http://www.w3.org/2000/svg" width="200" height="160" viewBox="0 0 100 80"><path d="M14 60C20 30 40 8 62 10C80 12 88 30 90 50L76 40C74 46 76 54 78 60Z" fill="#d31f2b"/><rect x="8" y="56" width="76" height="17" rx="8.500" fill="#fff" stroke="#c9c9c9" stroke-width="1.500"/><circle cx="89" cy="53" r="9" fill="#fff" stroke="#c9c9c9" stroke-width="1.500"/></svg>';
  const hat=new Image();
  // A double-clicked page (file://) may not read image files into a canvas, so use the copies built into crest-data.js there
  const local=location.protocol==="file:";
  const start=()=>{hat.src="data:image/svg+xml,"+encodeURIComponent(HAT);};
  // Browser tab icon: the same maroon tile as the usual favicon, with a bigger hat so it reads at tab size
  function favicon(){
    const logo=new Image();
    logo.onload=()=>{
      const c=document.createElement("canvas"),x=c.getContext("2d");c.width=c.height=64;
      x.fillStyle="#6b1e2e";x.beginPath();x.moveTo(14,6);x.arcTo(64,6,64,64,13);x.arcTo(64,64,0,64,13);x.arcTo(0,64,0,6,13);x.arcTo(0,6,64,6,13);x.fill();
      x.drawImage(logo,3,14,56,56*logo.naturalHeight/logo.naturalWidth);
      x.translate(46,14);x.rotate(.22);x.drawImage(hat,-18,-14.4,36,28.8);
      document.querySelectorAll('link[rel~="icon"]').forEach(l=>l.remove());
      const link=document.createElement("link");link.rel="icon";link.type="image/png";link.href=c.toDataURL();document.head.append(link);
    };
    logo.src=local?window.LOGO.data:"assets/logo-it-officers.png";
  }
  hat.addEventListener("load",favicon);
  hat.onload=()=>document.querySelectorAll('img[src*="crest.png"],img[src*="logo-it-officers.png"]').forEach(img=>{
    const original=img.getAttribute("src"),logo=new Image();
    logo.onload=()=>{
      // Same size and shape as the logo, so no layout changes: the logo shrinks a little to make room for the hat
      const w=logo.naturalWidth,h=logo.naturalHeight,c=document.createElement("canvas"),x=c.getContext("2d");
      c.width=w;c.height=h;x.drawImage(logo,w*.07,h*.14,w*.86,h*.86);
      const hw=Math.min(w,h)*.52,hh=hw*.8;
      x.translate(w*.93-hw/2,hh/2);x.rotate(.22);x.drawImage(hat,-hw/2,-hh/2,hw,hh);
      const hatted=c.toDataURL();img.src=hatted;
      // Printed pages keep the plain official logo
      addEventListener("beforeprint",()=>{img.src=original;});addEventListener("afterprint",()=>{img.src=hatted;});
    };
    logo.src=local?(original.includes("crest.png")?window.CREST:window.LOGO).data:original;
  });
  if(!local||window.CREST&&window.LOGO)start();
  else{const s=document.createElement("script");s.src="js/crest-data.js?v=7";s.onload=start;document.head.append(s);}
})();
