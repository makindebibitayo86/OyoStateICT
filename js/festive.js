/* Christmas hats on the logos, 1 December to 2 January only. To switch off, set ON to false. */
(function(){
  const ON=true,d=new Date();
  if(!ON||!(d.getMonth()===11||(d.getMonth()===0&&d.getDate()<=2)))return;
  const HAT='<svg xmlns="http://www.w3.org/2000/svg" width="200" height="160" viewBox="0 0 100 80"><path d="M14 60C20 30 40 8 62 10C80 12 88 30 90 50L76 40C74 46 76 54 78 60Z" fill="#d31f2b"/><rect x="8" y="56" width="76" height="17" rx="8.500" fill="#fff" stroke="#c9c9c9" stroke-width="1.500"/><circle cx="89" cy="53" r="9" fill="#fff" stroke="#c9c9c9" stroke-width="1.500"/></svg>';
  const hat=new Image();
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
    logo.src=original;
  });
  hat.src="data:image/svg+xml,"+encodeURIComponent(HAT);
})();
