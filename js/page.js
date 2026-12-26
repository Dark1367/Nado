// Обычная часть страницы: ползунок рабочих мест пересчитывает тарифы.
const r=document.getElementById('seats'),o=document.getElementById('so'),c=[...document.querySelectorAll('[data-price]')],f=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'\u00a0');
const word=n=>{const a=n%10,b=n%100;return a==1&&b!=11?'рабочее место':a>1&&a<5&&(b<12||b>14)?'рабочих места':'рабочих мест'};
function calc(){const n=+r.value,k=n>=700?.8:n>=300?.9:1;o.textContent=`${f(n)} ${word(n)}${k<1?`, скидка ${Math.round((1-k)*100)}%`:''}`;c.forEach(x=>{const p=+x.dataset.price*k;x.querySelector('.p').textContent=f(p)+' ₽';x.querySelector('.sum').textContent=`${f(p*n)} ₽ в месяц за всех`});r.style.setProperty('--f',(n-r.min)/(r.max-r.min)*100+'%')}
r.addEventListener('input',calc);calc();
