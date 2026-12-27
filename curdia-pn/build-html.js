// 사용법: node build-html.js → 폰트까지 담긴 단일 파일 CURDIA-PN-상세페이지.html 생성
const fs=require('fs'),path=require('path'),d=__dirname;
const font=fs.readFileSync(path.join(d,'fonts/WantedSansVariable.woff2')).toString('base64');
const src=fs.readFileSync(path.join(d,'index.html'),'utf8'),key='url(fonts/WantedSansVariable.woff2)';
if(!src.includes(key))throw new Error('폰트 경로를 찾지 못했습니다');
fs.writeFileSync(path.join(d,'CURDIA-PN-상세페이지.html'),src.replace(key,()=>`url(data:font/woff2;base64,${font})`));
