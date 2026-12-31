const cfg=window.APP_CONFIG||{};
const ready=cfg.SUPABASE_URL?.startsWith('https://')&&!cfg.SUPABASE_URL.includes('YOUR_PROJECT')&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_ANON_KEY.includes('YOUR_');
const db=ready?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const img=(u)=>u||'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=900&q=75';
const date=s=>s?new Date(s).toLocaleDateString('bn-BD',{year:'numeric',month:'long',day:'numeric'}):'';
const link=n=>`/news/${encodeURIComponent(n.slug)}`;
document.getElementById('today').textContent=new Date().toLocaleDateString('bn-BD',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
document.getElementById('year').textContent=new Date().getFullYear();
function card(n){return `<article class="card"><a href="${link(n)}"><img loading="lazy" src="${esc(n.image_url||'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=900')}" alt=""><div class="pad"><div class="meta">${esc(n.category_name||'সংবাদ')} · ${date(n.published_at)}</div><h3>${esc(n.title)}</h3><p>${esc(n.excerpt)}</p></div></a></article>`}
async function load(){
 if(!db){document.getElementById('featured').innerHTML='<div class="panel">Supabase সংযোগ সেটআপ করা হয়নি। README.md অনুযায়ী public/config.js ফাইলে Project URL ও anon key বসান।</div>';return}
 const [catsRes,newsRes]=await Promise.all([db.from('categories').select('*').order('name'),db.from('news').select('*,categories(name)').eq('is_published',true).order('published_at',{ascending:false}).limit(30)]);
 if(catsRes.data){const cats=catsRes.data;document.getElementById('navcats').innerHTML='<a href="/">প্রচ্ছদ</a>'+cats.map(c=>`<a href="/?category=${encodeURIComponent(c.slug)}">${esc(c.name)}</a>`).join('');document.getElementById('sidecats').innerHTML=cats.map(c=>`<a href="/?category=${encodeURIComponent(c.slug)}">${esc(c.name)}</a>`).join('')}
 if(newsRes.error){document.getElementById('featured').innerHTML='<p>সংবাদ লোড করা যায়নি। Supabase সেটিংস পরীক্ষা করুন।</p>';return}
 const news=(newsRes.data||[]).map(n=>({...n,category_name:n.categories?.name}));
 const breaking=news.find(n=>n.is_breaking);if(breaking)document.getElementById('tickerText').innerHTML=`<a href="${link(breaking)}">${esc(breaking.title)}</a>`;
 const top=news.slice(0,3);
 if(top.length){document.getElementById('featured').innerHTML=`<article class="hero"><a href="${link(top[0])}"><img src="${esc(top[0].image_url||'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200')}" alt=""><div class="pad"><div class="meta">${esc(top[0].category_name||'সংবাদ')} · ${date(top[0].published_at)}</div><h2>${esc(top[0].title)}</h2><p>${esc(top[0].excerpt)}</p></div></a></article><div class="feature-stack">${top.slice(1).map(n=>`<article class="feature-small"><a href="${link(n)}"><img src="${esc(n.image_url||'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=500')}" alt=""></a><div class="pad"><div class="meta">${esc(n.category_name||'সংবাদ')}</div><h3><a href="${link(n)}">${esc(n.title)}</a></h3><small class="meta">${date(n.published_at)}</small></div></article>`).join('')}</div>`}else document.getElementById('featured').innerHTML='<p class="empty">এখনো কোনো সংবাদ প্রকাশ করা হয়নি।</p>';
 window.allNews=news;render(news.slice(3));
 const cat=new URLSearchParams(location.search).get('category');if(cat){const c=catsRes.data?.find(x=>x.slug===cat);if(c)render(news.filter(n=>n.category_id===c.id))}
}
function render(items){document.getElementById('newsGrid').innerHTML=items.map(card).join('');document.getElementById('empty').hidden=items.length>0}
document.getElementById('searchForm').addEventListener('submit',e=>{e.preventDefault();const q=document.getElementById('searchInput').value.toLocaleLowerCase();render((window.allNews||[]).filter(n=>(n.title+' '+n.excerpt+' '+n.content).toLocaleLowerCase().includes(q)))});
load();
