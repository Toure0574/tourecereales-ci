(() => {
const grid=document.querySelector('#catalog-grid'), tools=document.querySelector('#catalog-tools'), search=document.querySelector('#catalog-search'), filter=document.querySelector('#catalog-filter'), count=document.querySelector('#catalog-count'), select=document.querySelector('#fp');
const initial=Array.from(grid.querySelectorAll('.card')).map(x=>({nom:x.querySelector('h3').textContent,icone:x.querySelector('.ic').textContent,description:x.querySelector('p').textContent,prix_fcfa:null,unite:'kg',disponibilite:'Sur demande'}));
let products=initial;
const valid=x=>x&&typeof x.nom==='string'&&x.nom.trim()&&typeof x.description==='string'&&['Disponible','Sur demande','Indisponible'].includes(x.disponibilite)&&(x.prix_fcfa===null||Number.isFinite(x.prix_fcfa)&&x.prix_fcfa>=0);
const norm=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function node(tag,cls,value){const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e}
function updateSelect(){const old=select.value;select.replaceChildren(...products.filter(p=>p.disponibilite!=='Indisponible').map(p=>new Option(p.nom)),new Option('Autre')); if([...select.options].some(o=>o.value===old))select.value=old}
function draw(){
const q=norm(search.value.trim()); const found=products.filter(p=>(!filter.value||p.disponibilite===filter.value)&&norm(p.nom+' '+p.description).includes(q));
grid.replaceChildren();count.textContent=found.length+' produit'+(found.length!==1?'s':'');
for(const p of found){const card=node('div','card');card.append(node('div','ic',p.icone||'🌾'),node('h3','',p.nom),node('p','',p.description));card.append(node('p','catalog-price',p.prix_fcfa===null?'Prix sur demande':Intl.NumberFormat('fr-FR').format(p.prix_fcfa)+' FCFA / '+(p.unite||'kg')));card.append(node('span','catalog-status'+(p.disponibilite==='Indisponible'?' off':''),p.disponibilite));if(p.disponibilite!=='Indisponible'){const a=node('a','q','Demander un devis →');a.href='#contact';a.style.display='block';a.addEventListener('click',()=>{select.value=p.nom}); card.append(a)}grid.append(card)}
if(!found.length)grid.append(node('p','catalog-empty','Aucun produit ne correspond à votre recherche.'));
}
tools.hidden=false;search.addEventListener('input',draw);filter.addEventListener('change',draw);draw();updateSelect();
fetch('./catalogue.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Catalogue indisponible');return r.json()}).then(data=>{if(!Array.isArray(data)||!data.every(valid))throw Error('Catalogue incorrect');products=data;updateSelect();draw()}).catch(()=>{count.textContent+=' · catalogue de secours';});
})();