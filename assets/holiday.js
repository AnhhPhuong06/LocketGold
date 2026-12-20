(() => {
 const hero=document.querySelector('.hero')
 const today=new Date()
 if(!hero||today.getMonth()!==11||today.getDate()>28)return
 hero.classList.add('holiday')
 const lights=Array.from({length:42},(_,i)=>'<ellipse cx="'+(12+i*36)+'" cy="'+(13-6*Math.sin(i*1.1))+'" rx="3.7" ry="7" fill="'+['#ffb000','#ec3642','#21beaf','#b6cd00'][i%4]+'"/>').join('')
hero.insertAdjacentHTML('beforeend','<svg class="winter"><path d="M0 10 '+Array.from({length:21},(_,i)=>'q36 '+(i%2?15:-15)+' 72 0').join(' ')+'" stroke="#523813" fill="none"/>'+lights+'</svg><div class="snow"></div>')
const snow=document.querySelector('.snow')
for(let i=0;i<28;i++)snow.insertAdjacentHTML('beforeend','<i style="left:'+Math.random()*99+'%;animation-delay:-'+Math.random()*10+'s"></i>')
hero.insertAdjacentHTML('beforeend','<div class="ornaments" aria-hidden="true"><span>🎄</span><span>🔔</span><span>🦌</span><span>🎁</span></div>')

})()
