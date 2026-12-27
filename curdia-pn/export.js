// 사용법: node export.js  → naver-860/, coupang-780/ 에 전체 이미지와 구간별 이미지를 저장
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const BAN=/통증|완화|치료|교정|예방|재활|개선|회복|효과|효능|300건|1,?766/;
(async()=>{
  const b=await chromium.launch();
  for(const [w,dir] of [[860,'naver-860'],[780,'coupang-780']]){
    const out=path.join(__dirname,dir);fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
    const p=await b.newPage({viewport:{width:w,height:1600},deviceScaleFactor:1});
    await p.goto('file://'+path.join(__dirname,'index.html')+'?w='+w);
    await p.waitForSelector('body[data-ready]');
    const r=await p.evaluate(()=>{
      const cuts=[...document.querySelectorAll('[data-cut]')].map(s=>{const q=s.getBoundingClientRect();return{name:s.dataset.cut,y:q.top,b:q.bottom}});
      let min=99;const small=[],over=[];
      const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
      while(tw.nextNode()){const e=tw.currentNode.parentElement;if(!tw.currentNode.data.trim()||e.closest('script,style'))continue;
        const f=parseFloat(getComputedStyle(e).fontSize);min=Math.min(min,f);if(f<24)small.push(tw.currentNode.data)}
      document.querySelectorAll('body *').forEach(e=>{if(e.closest('svg,script'))return;const q=e.getBoundingClientRect();if(q.right>innerWidth+.5||e.scrollWidth>e.clientWidth+1&&e.clientWidth)over.push(e.tagName+'.'+e.className+':'+e.textContent.slice(0,20))});
      const lines=[...document.querySelectorAll('h1,h2,h3')].map(h=>[h.textContent,Math.round(h.getBoundingClientRect().height/parseFloat(getComputedStyle(h).lineHeight))]).filter(x=>x[1]>2);
      const cols=Math.max(...[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).display==='grid').map(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length));
      return{cuts,min,small,over,lines,cols,h:document.documentElement.scrollHeight,text:document.body.innerText,font:document.fonts.check('32px "Wanted Sans"')}});
    await p.setViewportSize({width:w,height:r.h});
    await p.screenshot({path:path.join(out,'전체.png')});
    for(const c of r.cuts){const y=Math.round(c.y),h=Math.round(c.b)-y;
      await p.screenshot({path:path.join(out,c.name+'.png'),clip:{x:0,y,width:w,height:h}});c.h=h;c.y=y}
    console.log(dir,'높이',r.h,'구간합',r.cuts.reduce((a,c)=>a+c.h,0),'최소글자',r.min,'최대열',r.cols,'폰트',r.font,'\n넘침',r.over,'\n3줄이상 제목',r.lines,'\n금지어',r.text.match(BAN));
    console.log(r.cuts.map(c=>`${c.name} y${c.y} h${c.h}`).join('\n'));
  }
  await b.close();
})();
