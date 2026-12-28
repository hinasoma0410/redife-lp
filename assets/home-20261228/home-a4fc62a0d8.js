;(()=>{
 const redirects={'#needs':'#services','#service':'#audience','#contact':'#prepare','#contact-form':'#prepare','#one-time-prices':'#plans','#advisor-set-prices':'#price','#advisor-details':'#price','#content-support':'#price','#work-atelier-cuore':'#project-1','#work-sara-sauna':'#project-2'}
 const redirect=()=>{const to=redirects[location.hash];if(to)location.replace(to)}
 window.addEventListener('hashchange',redirect); redirect()
})()
;
(()=>{
 const one=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
 const drawer=one('#drawer'),opener=one('#opener'),desktop=matchMedia('(min-width:760px)')
 if(typeof drawer.showModal==='function'){
   opener.hidden=false
   opener.onclick=()=>drawer.showModal()
   one('#closer').onclick=()=>drawer.close()
   drawer.onclick=e=>{
     if(e.target.closest('a'))drawer.close()
     else if(e.target===drawer && e.clientX<drawer.getBoundingClientRect().left)drawer.close()
   }
   desktop.addEventListener('change',()=>{if(desktop.matches && drawer.open)drawer.close()})
 }
 const viewer=one('#viewer')
 if(typeof viewer.showModal==='function'){
   const frame=one('#frame')
   const mag=one('#magnify')
   function setZoom(on){
     mag.setAttribute('aria-pressed',String(on))
     frame.classList.toggle('double',on)
     frame.scrollLeft=on?(frame.scrollWidth-frame.clientWidth)/2:0
     frame.scrollTop=0
   }
   mag.onclick=()=>setZoom(!frame.classList.contains('double'))
   one('#dismiss').onclick=()=>viewer.close()
   viewer.addEventListener('click',e=>{
    if(e.target!==viewer)return
    const r=viewer.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()
   })
   viewer.onclose=()=>frame.replaceChildren()
   const landButton=one('.open-land')
   if(landButton){
     landButton.hidden=false
     landButton.addEventListener('click',()=>{
       const full=one('.land-answer').cloneNode()
       full.className='workimg'
       one('#viewer-name').textContent='土地探しの相談例'
       frame.replaceChildren(full)
       viewer.showModal()
       setZoom(false)
     })
   }
   all('figure .workimg, .evidence img, #works .more img').forEach(img=>{
     const proof=img.closest('.evidence'),extra=img.closest('.more')
     const a=document.createElement('button'),name=img.closest('.case').dataset.name
     a.className=proof?'inspect-detail':extra?'more-zoom':'enlarge';a.type='button';a.setAttribute('aria-haspopup','dialog')
     a.setAttribute('aria-label',name+'の'+(proof?proof.textContent.trim().replace(/を見る$/,''):extra?img.alt:'トップ画面')+'を拡大')
     if(extra){
       img.before(a);a.append(img)
     }else if(proof){
       img.before(a);a.append(img,proof.querySelector('span'));a.setAttribute('aria-label',name+'の'+a.textContent.trim())
     }else{
       a.textContent='画像を拡大'
       img.closest('figure').querySelector('.view-actions').append(a)
     }
     a.onclick=()=>{
       const full=img.cloneNode();full.className='workimg'
       full.removeAttribute('loading');full.removeAttribute('fetchpriority')
       one('#viewer-name').textContent=name
       frame.replaceChildren(full);viewer.showModal();setZoom(false)
     }
   })
 }
})();
;(()=>{
 if(!window.IntersectionObserver)return
 const stroke=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries)if(isIntersecting){
      target.closest('.case').classList.add('marked')
      stroke.unobserve(target)
   }
 })
 document.querySelectorAll('#works .nib').forEach(el=>stroke.observe(el))
})()


;;(()=>{
 const group=document.querySelector('.search-tabs')
 const tabs=[...group.querySelectorAll('button')]
 const pages=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')))
 if(!pages.every(Boolean))return
 function select(i,focus=false){
  tabs.forEach((tab,n)=>{
    const active=n===i
    tab.tabIndex=active?0:-1
    tab.setAttribute('aria-selected',String(active))
    pages[n].hidden=!active
  })
  document.querySelector('.trial a').setAttribute('href',tabs[i].id==='choose-seo'?'#prepare-seo':'#prepare-ai')
  if(focus)tabs[i].focus({preventScroll:true})
 }
 function changeTab(i,focus=false){
   select(i,focus)
   const hash='#'+pages[i].id
   if(location.hash!==hash){
    try{history.replaceState(history.state,'',hash)}
    catch(e){if(e.name!=='SecurityError')throw e}
   }
 }
 tabs.forEach((tab,n)=>{
  pages[n].setAttribute('role','tabpanel')
  pages[n].setAttribute('aria-labelledby',tab.id)
  pages[n].tabIndex=0
  tab.addEventListener('click',()=>changeTab(n))
  tab.addEventListener('keydown',e=>{
    const at={Home:0,End:tabs.length-1,ArrowRight:(n+1)%tabs.length,ArrowLeft:(n+tabs.length-1)%tabs.length}[e.key]
    if(typeof at==='number'){e.preventDefault();changeTab(at,true)}
  })
 })
 const notes={
  '倉敷 lp制作':['LP制作ページ',127,'7.8','検索結果のタイトルに|地域名と料金を入れる','タイトル案',document.querySelector('#suggestion').textContent],
  '倉敷 ランディングページ制作':['LP制作ページ',58,'14.6','見出しで制作を頼める|範囲を伝える','見出し案','倉敷のランディングページ制作|原稿づくりから公開まで'],
  '倉敷 seo':['トップページ',10,'18.5','トップページから|SEOの料金へ案内する','リンクの文言案','既存サイトのSEO分析｜|調査内容と料金を見る'],
  '岡山 ランディングページ制作':['LP制作ページ',13,'89.4','制作の流れに|相談方法を添える','案内文の例','岡山県内は対面で|全国からオンラインで相談できます'],
  '岡山 lp制作':['LP制作ページ',12,'95.3','LP制作ページから|岡山の事例へ案内する','リンクの文言案','岡山の制作事例を見る｜|宿泊施設・設計事務所・サウナ']
 }
 const seo=document.querySelector('#report-seo')
 seo.addEventListener('rankchange',event=>{
   const row=seo.querySelectorAll('.rank-row')[event.detail.index]
   const query=row.querySelector('.rank-query').textContent.trim().replace(/\s+/g,' ')
   document.querySelector('#term-name').textContent=query
   document.querySelector('#term-name').classList.toggle('wide-term',query.length>10)
   document.querySelector('#amount-seen').textContent=row.querySelector('.rank-count b').textContent
   document.querySelector('#amount-hit').textContent=row.querySelector('.rank-extra span:last-child b').textContent
   const entry=notes[query]
   document.querySelector('.search-rewrite').hidden=!entry
   if(entry){
     document.querySelector('#suggest-label').textContent=entry[4]
     const parts=entry[5].replace('倉敷のLP制作｜','倉敷のLP制作｜|').split('|')
     document.querySelector('#suggestion').replaceChildren(...parts.map(text=>{
       const part=document.createElement('span')
       part.textContent=text
       return part
     }))
   }
   document.querySelector('#page-observed').textContent=entry?entry[0]+'　'+entry[1]+'回表示・平均'+entry[2]+'位':''
   document.querySelector('#follow-up').replaceChildren(...entry[3].split('|').map(text=>{
      const part=document.createElement('span')
      part.textContent=text
      return part
   }))
 })
 pages.forEach((p,n)=>{
   const btn=p.querySelector('.also')
   btn.hidden=false
   btn.onclick=()=>{
     changeTab(1-n,true)
     group.scrollIntoView({block:'start'})
   }
 })
 const example=document.querySelector('#search')
 const nav=document.querySelector('#services')
 const paths=['#search','#report-seo','#report-ai']
 function display(hash,move=false){
   example.hidden=false
   select(hash==='#report-ai'?1:0)
   if(move){
     example.focus({preventScroll:true})
     example.scrollIntoView({block:'start'})
   }
 }
 function recover(){
   const hash=location.hash
   if(paths.includes(hash)) display(hash,true)
   else if(['','#top','#services','#visibility'].includes(hash)){
     example.hidden=true
     if(hash==='#services')nav.scrollIntoView({block:'start'})
     if(hash==='#visibility')document.querySelector('#visibility').scrollIntoView({block:'start'})
   }
 }
 for(const link of document.querySelectorAll('#services a,.layer,.studies a')){
   if(!paths.includes(link.hash))continue
   link.addEventListener('click',e=>{
     if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
     if(location.hash===link.hash){e.preventDefault();display(link.hash,true)}
     else display(link.hash)
   })
 }
 for(const face of document.querySelectorAll('[data-layer]')){
   const jump=document.querySelector('.layer.'+face.dataset.layer)
   face.addEventListener('click',()=>jump.click())
 }
 group.hidden=false
 example.hidden=true
 if(paths.includes(location.hash))display(location.hash)
 window.addEventListener('hashchange',recover)
 window.addEventListener('pageshow',e=>{if(!e.persisted&&paths.includes(location.hash))recover()})
})()

;;(() => {
  const report = document.querySelector('.rank-report')
  if (!report) return
  const rows = [...report.querySelectorAll('.rank-row')]
  const output = report.querySelector('.rank-result')
  const idea = document.querySelector('#change-idea')
  const back = document.createElement('button')
  const mobile=matchMedia('(max-width: 900px)')
  back.type='button'
  back.className='rank-back'
  back.textContent='検索語を選び直す ↓'
  back.onclick=()=>{
    const current=rows.find(r=>r.getAttribute('aria-pressed')==='true')
    current.focus({preventScroll:true})
    current.scrollIntoView({block:'center'})
  }
  const showIdea=()=>{
    idea.focus({preventScroll:true})
    idea.scrollIntoView({block:'start'})
  }
  const status=document.createElement('span')
  status.setAttribute('role','status')
  status.className='read-status'
  report.append(status)
  const select = row => {
    rows.forEach(item => item.setAttribute('aria-pressed', String(item === row)))
    const term = row.querySelector('.rank-query').cloneNode(true)
    const metrics = row.querySelector('.rank-extra').cloneNode(true)
    metrics.hidden = false
    output.replaceChildren(term, metrics)
    output.prepend('サイト全体　')
    const seen=row.querySelector('.rank-count b').textContent
    const clicks=metrics.querySelectorAll('b')[1].textContent
    report.dispatchEvent(new CustomEvent('rankchange', {bubbles: true, detail: {index: rows.indexOf(row)}}))
    if(!output.hidden) status.textContent=term.textContent+'　表示'+seen+'回　クリック'+clicks+'回　改善案　'+idea.querySelector('#follow-up').textContent
  }
  rows.forEach((row, i) => {
    const extra = row.querySelector('.rank-extra')
    extra.hidden = true
    row.setAttribute('aria-controls','change-idea')
    row.disabled=false
    row.addEventListener('click',()=>{
      select(row)
      if(mobile.matches){
        idea.append(back)
        showIdea()
      }
    })
    row.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const offsets = { ArrowUp: -1, ArrowDown: 1, Home: -i, End: rows.length - 1 - i }
      if (!Object.hasOwn(offsets, event.key)) return
      event.preventDefault()
      const next = rows[(i + offsets[event.key] + rows.length) % rows.length]
      next.focus()
      select(next)
    })
  })
  select(rows[0])
  output.hidden = false
  report.querySelector('.rank-hint').hidden = false
})()
;(()=>{
 const plans=document.getElementById('plans')
 function reveal(){
   if(location.hash!=='#plans')return
   plans.open=true
   requestAnimationFrame(()=>plans.scrollIntoView())
 }
 document.querySelector('#work-path a[href="#plans"]').addEventListener('click',e=>{
   if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0)plans.open=true
 })
 window.addEventListener('hashchange',reveal)
 window.addEventListener('pageshow',reveal)
 for(const box of document.querySelectorAll('.estimate')){
   function update(){
    const radio=box.querySelector('input:checked[type=radio]')
    const base=radio?Number(radio.value):100000
    const photo=box.querySelector('.shoot input').checked
    const price=((base+(photo?15000:0))/10000)+'万円〜'
    const name=radio?radio.dataset.name+'（'+radio.dataset.size+'）':'LP制作（1ページ）'
    box.querySelector('output').value=price
    const line=box.parentElement.querySelector('summary')
    line.querySelector('.fee-price em').textContent=radio?radio.dataset.size:'1ページ'
    line.querySelector('.amount b').textContent=price.replace('万円〜','')
    const note=line.querySelector('.fee-topic small')
    if(!note.dataset.defaultText)note.dataset.defaultText=note.textContent
    note.textContent=photo?(radio?radio.dataset.name:'LP制作')+'　写真撮影込み':(radio&&radio.value!=='198000'?radio.dataset.name+'プラン':note.dataset.defaultText)
    box.dataset.guide=name+(photo?'・撮影込み':'')+'　'+price+'（税込）'
    box.dataset.draft=name+(photo?'と岡山県内での写真撮影':'')+'を検討しています\n必要な作業と費用について相談したいです'
   }
   box.addEventListener('change',update)
   window.addEventListener('pageshow',update)
   update()
   box.classList.add('live')
 }
})()

;(()=>{
const scope=document.querySelector('#diagnosis')
const el=id=>document.getElementById(id)
const prepare=el('prepare'),topic=el('topic')
const free=scope.querySelector('.free-scope'), build=scope.querySelector('.build-scope')
const group=prepare.querySelector('.contact')
const diagnosis='Google検索とAIの両方を調べます\nURLか店名・社名をお送りください'
const searchCategory='今のサイトのSEO・AIO・LLMO対策'
const topics={
 seo:{service:'seo',category:searchCategory,guide:diagnosis,text:'無料診断を希望します\nGoogle検索で見つかりにくいページと優先して直す箇所を知りたいです',hint:'サイトのURLを添えてください\nサイトがない場合は店名か会社名で結構です'},
 ai:{service:'seo',category:searchCategory,guide:diagnosis,text:'無料診断を希望します\nAIが自社のサービスや料金を正しく紹介しているか知りたいです',hint:'サイトのURLを添えてください\nサイトがない場合は店名か会社名で結構です'},
 new:{service:'web',category:'ホームページ・LP制作',price:'3ページ 19.8万円〜',guide:'どんな人に何を伝えたいサイトですか',intro:'「初めてのお客さまにメニューと料金を見てもらい予約につなげたい」など目的を聞かせてください\n必要なページを一緒に考えます',text:'ホームページを作りたいです\n目的に合うページ構成や制作費の目安を知りたいです\n進め方も教えてください',hint:'例「予約を増やしたい」など目的を添えてください'},
 lp:{service:'lp&intent=consult',category:'LP制作の相談',price:'1ページ 10万円〜',guide:'紹介したい商品やサービスを教えてください',intro:'ひとつの商品やサービスを紹介し相談や予約に案内するページです\n原稿作成からデザインと公開まで担当します',text:'LP制作を検討しています\n問い合わせや予約につなげる見せ方と制作費用について相談したいです',hint:'紹介したい商品名やサービス名を添えてください'},
 paid:{service:'seo',category:searchCategory,price:'初回分析 5.5万円',guide:'修正作業は別途お見積もりです',intro:'サイト全体を調べ修正の優先順位と見出しやよくある質問の書き換え案をお伝えします',text:'SEO・AI検索の有料分析を検討しています\n分析する範囲と修正をお願いする場合の費用について教えてください',hint:'調べたいサイトのURLを添えてください'},
 app:{service:'app',category:'業務改善ツール制作',price:'1ツール 3万円〜',guide:'時間のかかる作業を教えてください',intro:'毎日の仕事で手間がかかる作業を伺って業務に合わせたツールを作ります\n動作確認と修正1回を含みます',text:'業務ツール制作の相談です\n繰り返し行う作業を減らしたいのでできることや費用の目安を教えてください',hint:'どんな作業に困っているかを添えてください'},
 advisor:{service:'advisor',category:'デジタル顧問',price:'月額 3万円',guide:'最低3か月　以降1か月ごとに更新です',intro:'パソコン操作やAIの使い方などを月に1回相談できます\n普段お困りのことをお聞かせください',text:'デジタル顧問を検討しています\n相談できる内容や毎月の相談の進め方を教えてください',hint:'使い方を相談したいツールなどを添えてください'}
}
let active=''
const formView=el('inquiry'),review=el('check-panel'),desk=prepare.querySelector('.desk')
const msg=el('message'),draft=el('use-draft'),note=prepare.querySelector('.draft-feedback')
const steps=prepare.querySelectorAll('.steps li'),errorBox=prepare.querySelector('.form-alert')
const fields=['message','name','email','company','url','privacy']
let sample='',context='',lastExample='',stamp=0
const content=id=>el(id).value.trim()
function jump(element,block='start'){
 element.focus({preventScroll:true})
 element.scrollIntoView({block,behavior:'instant'})
}
function clearCopy(){
 stamp++
 el('copied').textContent=''
 el('manual-copy').value=''
 el('manual-copy').hidden=true
}
function showInput(){
 resetSubmission()
 review.hidden=true
 formView.hidden=false
 el('answers').replaceChildren()
 clearCopy()
 steps[0].setAttribute('aria-current','step')
 steps[1].removeAttribute('aria-current')
}
function syncDraft(){
 draft.hidden=!!content('message')
 note.textContent=''
}
function mark(id,text=''){
 el(id+'-error').textContent=text
 if(text)el(id).setAttribute('aria-invalid','true')
 else el(id).removeAttribute('aria-invalid')
}
function syncTopic(){
 showInput()
 fields.forEach(id=>mark(id))
 errorBox.textContent=''
 el('either').textContent=active==='lp'?'どちらも任意':'どちらか一方は必須'
 el('either').classList.toggle('optional',active==='lp')
 el('route-title').textContent=['seo','ai'].includes(active)?'無料診断':'無料相談'
 msg.placeholder='例　予約を増やすには何を直せばよいですか'
 if(active!=='general'||chosen)msg.placeholder='ご希望やお悩みをお書きください'
 syncDraft()
 if(lastExample && lastExample!==sample && msg.value===lastExample){
  msg.value=lastExample=sample
  note.textContent='選んだ内容に合わせて例文を更新しました'
 }
}
draft.addEventListener('click',()=>{
 if(content('message'))return
 msg.value=lastExample=sample
 msg.dispatchEvent(new Event('input',{bubbles:true}))
 note.textContent='例文を入れました　自由に書き換えられます'
 msg.focus()
 msg.setSelectionRange(msg.value.length,msg.value.length)
})
function validSite(value){
 if(/\s/.test(value)||/^[a-z]+:/i.test(value)&&!/^https?:\/\//i.test(value))return false
 try{
  const u=new URL(/^https?:\/\//i.test(value)?value:'https://'+value)
  return !u.username&&!u.password&&u.hostname.includes('.')&&u.hostname.split('.').every(part=>/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(part))
 }catch{return false}
}
function errors(){
 const map={}
 if(!content('message'))map.message='本文を書くか「例文を入力」を押してください'
 if(!content('name'))map.name='お名前を入力してください'
 if(!content('email')||el('email').validity.typeMismatch||!/@[^@]+\.[^@.]+$/.test(content('email')))map.email='返信先のメールアドレスを確認してください'
 if(active!=='lp'&&!content('company')&&!content('url'))map.company='店名・会社名かサイトのURLを入力してください'
 if(content('url')&&!validSite(content('url')))map.url='サイトのURLを確認してください\n例　https://example.com'
 if(!el('privacy').checked)map.privacy='内容を確認して同意にチェックを入れてください'
 return map
}
formView.addEventListener('input',event=>{
 const id=event.target.id
 if(!fields.includes(id))return
 if(id==='message'){if(msg.value!==lastExample)lastExample='';syncDraft()}
 const map=errors()
 for(const f of fields)if(!map[f])mark(f)
 errorBox.textContent=''
})
function addAnswer(label,value,id){
 if(!value)return
 const pair=document.createElement('div'),key=document.createElement('dt'),val=document.createElement('dd')
 const button=document.createElement('button')
 button.type='button'
 button.textContent='修正'
 button.setAttribute('aria-label',label+'を修正')
 button.onclick=()=>edit(id)
 key.textContent=label
 key.append(button)
 val.textContent=value
 pair.append(key,val)
 el('answers').append(pair)
}
function confirmInputs(remember=true){
 if(locked())return
 const map=errors(),first=Object.keys(map)[0]
 if(first){
  if(!review.hidden)showInput()
  fields.forEach(id=>mark(id,map[id]))
  errorBox.textContent=Object.keys(map).length+'か所をご確認ください'
  jump(el(first),'center')
  return
 }
 clearCopy()
 el('answers').replaceChildren()
 addAnswer('相談したいこと',topic.selectedOptions[0].textContent+(context?'\n'+context:''),'topic')
 for(const [label,id] of [['ご相談内容','message'],['お名前','name'],['メールアドレス','email'],['店名・会社名','company'],['サイトのURL','url']])addAnswer(label,content(id),id)
 addAnswer('個人情報の取り扱い','同意する','privacy')
 if(remember){
  try{
   const hash=active==='general'?'#prepare':'#prepare-'+active
   const state={path:chosen,quote:activeQuote,ref:group.dataset.ref}
   if(location.hash===hash)history.replaceState(state,'',hash)
   else history.pushState(state,'',hash)
   history.pushState({inquiryReview:true},'','#check-panel')
  }catch{}
 }
 steps[0].removeAttribute('aria-current')
 steps[1].setAttribute('aria-current','step')
 offerSend()
 formView.hidden=true
 review.hidden=false
 jump(prepare)
}
formView.addEventListener('submit',event=>{event.preventDefault();confirmInputs()})
let editTarget=null
function edit(id=''){
 if(locked())return
 if(location.hash==='#check-panel'&&history.state?.inquiryReview){
  if(editTarget!==null)return
  editTarget=id
  history.back()
  return
 }
 showInput()
 if(id)jump(el(id),'center')
 else jump(prepare)
}
// The existing same-origin contact form is the single source for the public form identifier.
async function destination(signal){
 if(location.origin!=='https://redaifu.com')throw Error('origin')
 const response=await fetch('/contact/',{credentials:'omit',redirect:'error',signal})
 if(!response.ok)throw Error('contact')
 const html=await response.text()
 const block=html.match(/<form\b[^>]*\bdata-email-form\b[^>]*>[\s\S]*?<\/form>/i)?.[0]||''
 const id=block.match(/<input\b[^>]*\bname=["']access_key["'][^>]*\bvalue=["']([a-z0-9-]{32,64})["']/i)?.[1]
 if(!id||!/^<form\b[^>]*\baction=["']https:\/\/api\.web3forms\.com\/submit["']/i.test(block))throw Error('configuration')
 return id
}
let phase='input',checked=null
const send=el('submit-now'),progress=el('submission-status'),help=el('send-help')
function payload(){
 const details=[topic.selectedOptions[0].textContent,context,content('message')].filter(Boolean).join('\n')
 return {subject:'【リダイフ】相談・お問い合わせ',from_name:'リダイフ公式サイト',
  name:content('name'),email:content('email'),company:content('company'),url:content('url'),
  category:topics[active]?.category||'まだ決まっていない',message:details,
  privacy:'プライバシーポリシーを確認し、送信に同意済み',botcheck:false}
}
function freeze(state){
 review.setAttribute('aria-busy',String(state))
 review.querySelectorAll('button').forEach(b=>{b.disabled=state})
}
function resetSubmission(){
 phase='input'
 checked=null
 progress.textContent=''
 help.hidden=true
 send.hidden=false
 freeze(false)
}
function offerSend(){
 phase='review'
 checked=JSON.stringify(payload())
 send.textContent=['seo','ai'].includes(active)?'無料診断を申し込む':'この内容で送信する'
}
function completed(category){
 phase='done'
 checked=null
 el('category').value=category
 document.dispatchEvent(new Event('redaifu:contact-success'))
 el('category').value=''
 clearCopy()
 formView.reset()
 for(const field of fields)if(field!=='privacy')el(field).value=''
 el('privacy').checked=false
 lastExample=''
 el('answers').replaceChildren()
 progress.textContent=''
 review.hidden=formView.hidden=true
 el('done').hidden=false
 el('done-title').textContent=['seo','ai'].includes(active)?'無料診断のお申し込みを受け付けました':'ご相談を受け付けました'
 steps[1].removeAttribute('aria-current')
 steps[2].setAttribute('aria-current','step')
 try{history.replaceState(null,'','#received')}catch{}
 jump(prepare)
}
function problem(unknown,reason){
 phase=unknown?'unknown':'failed'
 try{
  if(unknown)history.replaceState({waitingForReceipt:true},'','#receipt-unknown')
  else if(history.state?.waitingForReceipt)history.replaceState({inquiryReview:true},'','#check-panel')
 }catch{}
 freeze(false)
 send.hidden=unknown
 send.textContent='もう一度送信する'
 help.hidden=false
 progress.textContent=unknown?'受付結果を確認できませんでした\nすでに届いている可能性があります\n再送せずメールかLINEで受付状況をお問い合わせください':reason
 if(unknown)review.querySelectorAll('#answers button,#back-edit').forEach(b=>b.hidden=true)
 jump(progress,'center')
}
send.addEventListener('click',async()=>{
 if(!['review','failed'].includes(phase)||review.hidden)return
 if(Object.keys(errors()).length||JSON.stringify(payload())!==checked){
  edit('topic')
  errorBox.textContent='変更後の内容をもう一度ご確認ください'
  return
 }
 if(el('website').value||navigator.onLine===false){
  problem(false,'送信できませんでした\n入力内容と通信環境をご確認ください')
  return
 }
 const record=payload()
 phase='sending'
 freeze(true)
 send.textContent='送信中'
 progress.textContent='この画面を閉じずにお待ちください'
 help.hidden=true
 let posted=false,accepted=false
 const abort=new AbortController()
 const timer=setTimeout(()=>abort.abort(),20000)
 try{
  const key=await destination(abort.signal)
  if(abort.signal.aborted)throw Error('timeout')
  try{history.replaceState({waitingForReceipt:true},'','#check-panel')}catch{}
  posted=true
  const response=await fetch('https://api.web3forms.com/submit',{
   method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'strict-origin-when-cross-origin',
   headers:{'Content-Type':'application/json',Accept:'application/json'},
   body:JSON.stringify({...record,access_key:key}),signal:abort.signal})
  const result=await response.json()
  if(response.ok&&result?.success===true)accepted=true
  else problem(!(result?.success===false&&response.status<500),'受け付けられませんでした\n入力内容をご確認いただくかメールまたはLINEをご利用ください')
 }catch{
  problem(posted,'送信の準備ができませんでした\n通信環境をご確認いただくかメールまたはLINEをご利用ください')
 }finally{clearTimeout(timer)}
 if(accepted)completed(record.category)
})
const locked=()=>['sending','done','unknown'].includes(phase)

el('back-edit').onclick=()=>edit()
el('copy-all').onclick=async()=>{
 const text=[topic.selectedOptions[0].textContent,context,content('message')].filter(Boolean).join('\n')
 const token=++stamp
 try{
  await navigator.clipboard.writeText(text)
  if(stamp===token)el('copied').textContent='相談内容をコピーしました'
 }catch{
  if(stamp!==token)return
  const fallback=el('manual-copy')
  fallback.value=text
  fallback.hidden=false
  el('copied').textContent='下の文章を選択してコピーしてください'
  fallback.focus();fallback.select()
 }
}
desk.hidden=false

const paths={
 general:['改善点を一緒に整理','今のサイトの改善点や\n必要なページを考えます','提案内容と費用を確認','作業と費用をお伝えします\n相談だけでも大丈夫です'],
 new:['必要なページを一緒に整理','誰に何を伝えたいかを伺い原稿や写真の準備も含めて考えます','制作内容と費用を確認','制作費のほかにサーバーなどにかかる費用も確認してから依頼を決められます'],
 lp:['商品の魅力と目的を整理','紹介したい商品やサービスについて伺い予約や購入までの流れを考えます','制作範囲と見積もりを確認','費用とスケジュールを確認してから依頼を決められます'],
 seo:['Google検索とAIの回答を確認','どんな言葉で見つかるかを調べてAIの回答を公式の情報と照らし合わせます','無料診断の結果を見て検討','優先して直したい箇所をお伝えします\nご希望の方は30〜60分の無料相談で改善方法を一緒に考えられます'],
 paid:['分析したいページや検索語を整理','どの商品やサービスを見つけてほしいかを伺い調べる範囲を決めます','分析内容と費用を確認','初回分析は税込5.5万円です\n実際の修正をご希望の場合は別途お見積もりします'],
 app:['今の作業を一緒に確認','手間のかかる作業と使う人数を伺い必要な機能を絞ります','機能と費用を確認','ツールの制作費と外部サービスの利用料を確認してから依頼を決められます'],
 advisor:['毎月の作業を整理','更新したい内容と頻度を伺い月額に含まれる作業と別途費用がかかる作業を分けてご案内します','月額料金と契約期間を確認','月額3万円（税込）で最低3か月の契約です\nその後は1か月ごとの更新です']
}
const concerns=[
 ['予約や相談を増やしたい','サイトからの予約が少なく\n改善点を相談したいです'],
 ['検索からの訪問を増やしたい','検索からの訪問が少ないので\n原因と改善策を相談したいです'],
 ['改修と新規制作の費用を比べたい','今のサイトを修正する場合と\n作り直す場合の費用を知りたいです']
]
let activeQuote=null,chosen=''

function select(key,ref='',quote=null,path=''){
 if(locked())return false
 if(key!=='general'&&!Object.hasOwn(topics,key))return false
 if(topic.value===(path?'need'+path:key) && chosen===path && active===key && (group.dataset.ref||'')===ref && (group.dataset.quote||'')===(quote?.guide||''))return true
 chosen=path
 const need=concerns[path]
 if(need&&!topic.querySelector('[value="need'+path+'"]')){
    topic.add(new Option(need[0],'need'+path),topic.options[1])
 }
 activeQuote=quote
 group.dataset.quote=quote?.guide||''
 const first=document.querySelector('#process li:first-child span')
 const examples={new:'ホームページを新しく作りたい',lp:'ひとつの商品を紹介したい',seo:'検索からの訪問を増やしたい',ai:'AIに正しい料金を紹介してほしい',paid:'検索で競合との差を知りたい',app:'毎月の集計を楽にしたい',advisor:'サイトの更新を任せたい'}
 const wish=need?.[0]||examples[key]||'予約を増やしたい'
 first.textContent='「'+wish+'」など\nフォームかLINEでお気軽に'
 const steps=paths[key==='ai'?'seo':key]
 document.querySelectorAll('#process li:not(:first-child)').forEach((li,i)=>{
   li.querySelector('b').textContent=steps[i*2]
   li.querySelector('span').textContent=steps[i*2+1]
 })
 group.dataset.ref=ref
 active=key
 topic.value=need?'need'+path:key
 const item=topics[key],isFree=key==='seo'||key==='ai'
 free.hidden=!isFree
 build.hidden=isFree
 scope.setAttribute('aria-labelledby',isFree?'consult-title':'build-title')
 el('build-title').textContent=key==='general'?'まずは無料相談から':topic.selectedOptions[0].textContent
 el('build-intro').textContent=item?.intro||'「予約を増やしたい」などご希望をひとつ\n必要な作業と費用の目安をお伝えします'

 sample=quote?.draft||(ref?'「'+ref+'」の事例を見ました\n自社に合うページ構成と制作費を相談したいです':need?.[1]||item?.text||'ホームページからの問い合わせを増やしたいです\n何から始めるとよいか費用の目安を教えてください')
 context=quote?.guide||(ref?'参考事例　'+ref:'')
 let guide='ご予算が未定でもご相談いただけます'
 if(item?.price)guide=(['new','lp','app'].includes(key)?'制作費　':'')+item.price+'（税込）'
 if(isFree)guide='月3社まで　Google検索とAIの両方を調べます'
 if(key==='paid')guide='相談は無料です　分析は初回5.5万円（税込）\n修正作業は別途お見積もりです'
 if(key==='advisor')guide+='　最低3か月'
 el('route-guide').textContent=context||guide
 syncTopic()
 return true
}
function remember(){
 const hash=active==='general'?'#prepare':'#prepare-'+active
 const editing=/^#(prepare(-[a-z]+)?|diagnosis|route-title)$/.test(location.hash)
 try {history[editing?'replaceState':'pushState'](chosen?{path:chosen}:null,'',hash)}
 catch(error){if(error.name!=='SecurityError')throw error}
}
topic.addEventListener('change',()=>{
 const top=topic.getBoundingClientRect().top
 if(topic.value.startsWith('need'))select('general','',null,topic.value.slice(4))
 else select(topic.value)
 remember()
 window.dispatchEvent(new Event('topicchange'))
 const delta=topic.getBoundingClientRect().top-top
 if(Math.abs(delta)>1)window.scrollBy(0,delta)
})
window.addEventListener('concernchange',e=>{
 select('general','',null,e.detail)
 window.dispatchEvent(new Event('topicchange'))
})
select('general')
// Carry an explicit price selection down to the contact block even on a plain scroll.
document.querySelector('.rates').addEventListener('change',event=>{
 const estimate=event.target.closest('.estimate')
 if(!estimate)return
 select(estimate.dataset.kind,'',{guide:estimate.dataset.guide,draft:estimate.dataset.draft})
})

function restoreTopic(hash){
 if(hash==='#diagnosis')return select('seo')
 if(hash==='#prepare')return select('general')
 return hash.startsWith('#prepare-') && select(hash.slice(9))
}
// Only direct clicks write a project reference. Back/Forward reads that entry.
let pending=null
document.querySelectorAll('a[href^="#prepare"],a[href="#diagnosis"]').forEach(link=>{
 link.addEventListener('click',event=>{
   if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey)return
   const hash=link.hash
   const ref=link.hasAttribute('data-showcase')?(link.closest('.case')||document.querySelector('.case[data-in-view]')||document.querySelector('.case:not([hidden])'))?.dataset.name:
     link.matches(':is(header .consult,.bio-link):not([data-pricing])')&&hash==='#prepare-new'?group.dataset.ref:''
   const kind=hash.slice(9)
   const estimate=link.closest('.estimate')||(link.hasAttribute('data-pricing')&&document.querySelector('.rates details .estimate[data-kind="'+kind+'"]'))
   const quote=estimate?{guide:estimate.dataset.guide,draft:estimate.dataset.draft}:
     !ref&&active===kind?activeQuote:null
   const path=link.matches('.concern-link,[data-path]')?link.dataset.concern:link.matches('header .consult,.bio-link,.invite a')?chosen:''
   pending={hash,ref:ref||'',quote,path}
   if(hash===location.hash){event.preventDefault();resolveLocation()}
 })
})
function resolveLocation(){
 const anchor=location.hash
 if(!locked()&&history.state?.waitingForReceipt&&['#check-panel','#receipt-unknown'].includes(anchor)){
  formView.hidden=true
  review.hidden=false
  el('check-title').textContent='受付状況の確認'
  el('copy-all').hidden=true
  steps[0].removeAttribute('aria-current')
  steps[1].setAttribute('aria-current','step')
  problem(true)
  return
 }
 if(locked()){
  pending=null
  if(/^#(received|prepare|check-panel|diagnosis|route-title)/.test(anchor))jump(prepare)
  return
 }
 if(anchor==='#received'){jump(prepare);return}
 if(anchor==='#check-panel'){
  if(!Object.keys(errors()).length){confirmInputs(false);return}
  try{history.replaceState(null,'','#prepare')}catch{}
  showInput()
  jump(prepare)
  return
 }
 if(!review.hidden)showInput()
 const clicked=pending?.hash===anchor
 if(anchor==='#prepare'){
   const path=(clicked?pending.path:history.state?.path)||''
   if(clicked)try{history.replaceState(path?{path}:null,'',anchor)}catch(e){if(e.name!=='SecurityError')throw e}
   select('general','',null,path)
 }else if(anchor==='#prepare-new'||anchor==='#prepare-lp'){
   const ref=(clicked?pending.ref:history.state?.ref)||''
   const quote=clicked?pending.quote:history.state?.quote
   if(clicked){
     try{history.replaceState(ref||quote?{ref,quote}:null,'',anchor)}catch(e){if(e.name!=='SecurityError')throw e}
   }
   select(anchor.slice(9),ref,quote)
 }else{
   if(!restoreTopic(anchor)){pending=null;return}
 }
 pending=null
 window.dispatchEvent(new Event('topicchange'))
 const hash=location.hash
 requestAnimationFrame(()=>{
   if(location.hash!==hash)return
   if(editTarget!==null){
    const field=editTarget
    editTarget=null
    if(field){jump(el(field),'center');return}
    jump(prepare);return
   }
   const target=hash==='#diagnosis'||innerWidth>=960?scope:prepare
   if(target===prepare)target.focus({preventScroll:true})
   target.scrollIntoView({block:'start'})
 })
}
window.addEventListener('hashchange',resolveLocation)
window.addEventListener('pageshow',resolveLocation)
restoreTopic(location.hash)
})()

;(()=>{
 const section=document.querySelector('#works')
 const cases=[...section.querySelectorAll('.case')]
 const controls=section.querySelector('.slide-bar')
 const names=[...controls.querySelectorAll('.sectors button')]
 const list=section.querySelector('#view-list'),slides=section.querySelector('#view-slide')
 let selected=0,sliding=false
 const active=i=>{
   selected=i
   cases.forEach((el,n)=>el.toggleAttribute('data-in-view',n===i))
 }
 let raf=0
 function track(){
   raf=0
   if(sliding)return
   const line=Math.max(150,innerHeight*.39)
   let current=0
   cases.forEach((el,i)=>{if(el.getBoundingClientRect().top<line)current=i})
   if(current!==selected||!cases[current].hasAttribute('data-in-view'))active(current)
 }
 window.addEventListener('scroll',()=>{if(!sliding&&!raf)raf=requestAnimationFrame(track)},{passive:true})
 window.addEventListener('resize',track)
 function jump(index){
   const i=(index+cases.length)%cases.length
   const focus=cases[selected].contains(document.activeElement)
   section.style.setProperty('--slide-in',index<selected?'-24px':'24px')
   active(i)
   cases.forEach((el,n)=>{
     el.hidden=sliding&&n!==i
     if(el.hidden)el.querySelector('details').open=false
     names[n].setAttribute('aria-pressed',String(n===i))
   })
   controls.querySelector('.count').textContent='0'+(i+1)+' / 03'
   controls.querySelector('.meter').style.setProperty('--progress',(i+1)*100/cases.length+'%')
   controls.querySelector('#current').textContent=(i+1)+'件目 '+cases[i].dataset.name
   if(focus&&sliding)cases[i].querySelector('.enlarge,.visit-site')?.focus({preventScroll:true})
 }
 function mode(on){
   sliding=on
   section.classList.toggle('carousel',on)
   list.setAttribute('aria-pressed',String(!on));slides.setAttribute('aria-pressed',String(on))
   controls.hidden=!on
   jump(selected)
   if(!on)track()
 }
 list.onclick=()=>mode(false)
 slides.onclick=()=>mode(true)
 section.querySelector('#prev').onclick=()=>jump(selected-1)
 section.querySelector('#next').onclick=()=>jump(selected+1)
 names.forEach((btn,i)=>btn.onclick=()=>jump(i))
 section.addEventListener('keydown',e=>{
   if(!sliding||e.metaKey||e.altKey||e.ctrlKey||!e.target.closest('.slide-bar,.enlarge,.visit-site'))return
   const i={Home:0,End:cases.length-1,ArrowRight:selected+1,ArrowLeft:selected-1}[e.key]
   if(typeof i!=='number')return
   e.preventDefault();jump(i)
   if(names.includes(e.target))names[selected].focus({preventScroll:true})
 })
 let drag=null,suppress=false
 section.addEventListener('pointerdown',e=>{
   suppress=false;drag=null
   if(!sliding||!e.target.closest('.visual')||!e.isPrimary||e.button!==0)return
   drag={x:e.clientX,y:e.clientY,id:e.pointerId}
 })
 section.addEventListener('pointercancel',()=>{drag=null})
 section.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   drag=null;suppress=Math.hypot(dx,dy)>10
   if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4)jump(selected+(dx<0?1:-1))
 })
 section.addEventListener('click',e=>{
   if(suppress&&e.detail){suppress=false;e.preventDefault();e.stopPropagation()}
 },true)
 function follow(){
   const target=cases.find(c=>'#'+c.id===location.hash)
   if(target){mode(false);target.scrollIntoView({block:'start'});track()}
 }
 document.querySelectorAll('a[href="#project-1"]').forEach(el=>el.addEventListener('click',e=>{
   if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.button){mode(false);if(location.hash===el.hash)follow()}
 }))
 window.addEventListener('hashchange',follow)
 section.querySelector('.modes').hidden=false
 mode(false)
 if(location.hash.startsWith('#project-'))follow()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 if('IntersectionObserver' in window&&!reduced.matches){
   const observer=new IntersectionObserver(changes=>{
    for(const entry of changes)if(entry.isIntersecting){
     if(!sliding)entry.target.classList.add('arriving')
     observer.unobserve(entry.target)
    }
   },{threshold:.08})
   cases.forEach(c=>observer.observe(c.querySelector('.visual')))
 }
})()

;(() => {
  const ai = document.querySelector('#report-ai')
  const seo = document.querySelector('#report-seo')
  if (!ai || !seo || !window.IntersectionObserver || !Element.prototype.animate) return
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  const pending = new Map()
  const running = new Set()
  const arrow = ai.querySelector('.match-arrow')
  const rewrite = seo.querySelector('.search-rewrite')
  const mark = {backgroundSize: ['0% 100%', '100% 100%']}
  const draw = (el, frames, duration, delay) => {
    const animation = el.animate(frames, {duration, delay, fill:'backwards', easing:'cubic-bezier(.28,.58,.36,1)'})
    running.add(animation)
    animation.onfinish = animation.oncancel = () => running.delete(animation)
  }
  // Wait separately for each annotation on narrow screens. Never wait to show text.
  const observer = new IntersectionObserver(entries => {
    for (const e of entries) {
      const run = pending.get(e.target)
      if (!run || !motion.matches || e.intersectionRatio < .25) continue
      // A quick tab or viewport switch can invalidate a queued observation.
      const now = e.target.getBoundingClientRect()
      if (!now.height || now.bottom <= 0 || now.top >= window.innerHeight) continue
      pending.delete(e.target)
      observer.unobserve(e.target)
      run()
    }
  }, {threshold:.25})
  function whenVisible(el, run) {
    pending.set(el, run)
    observer.observe(el)
  }
  function annotateAI() {
    const subject = ai.querySelector('.match-title .match-ask')
    const circle = ai.querySelector('.match-circle path')
    const plan = ai.querySelector('.match-row .match-ask')
    whenVisible(subject, () => draw(subject, mark, 340, 0))
    whenVisible(ai.querySelector('.match-circle'), () => {
      // The outline uses non-scaling-stroke, so its dash is in screen units.
      const box = circle.getBoundingClientRect()
      const dash = Math.ceil(2 * (box.width + box.height) * 1.25)
      draw(circle, {strokeDasharray:[String(dash),String(dash)], strokeDashoffset:[dash,0]}, 440, 205)
    })
    // On small screens the second price enters much later than the plan.
    // Start at its arrival, keeping the full desktop sequence on direct jumps.
    let comparedAt
    whenVisible(plan, () => {
      comparedAt = performance.now()
      draw(plan, mark, 315, 475)
    })
    arrow.classList.add('trace-wait')
    whenVisible(ai.querySelector('.match-lp strong'), () => {
      arrow.classList.remove('trace-wait')
      const delay = comparedAt === undefined ? 0 : Math.max(0, 630 - (performance.now() - comparedAt))
      draw(arrow, {clipPath:['inset(0 0 100% 0)','inset(0)']}, 375, delay)
    })
  }
  function annotateSEO() {
    const term = seo.querySelector('.rank-row[aria-pressed=true] .rank-query')
    if (!term) return
    whenVisible(term, () => draw(term, mark, 255, 0))
    whenVisible(seo.querySelector('.rank-result .rank-extra'), () => {
      seo.querySelectorAll('.rank-result b').forEach((el,i) => draw(el, mark, 255, 115 + 95 * i))
    })
    whenVisible(rewrite, () => rewrite.classList.add('tracing'))
  }
  function reset() {
    observer.disconnect()
    pending.clear()
    running.forEach(animation => animation.cancel())
    running.clear()
    arrow.classList.remove('trace-wait')
    rewrite.classList.remove('tracing')
  }
  function refresh() {
    reset()
    if (!motion.matches) return
    if (!ai.hidden) annotateAI()
    if (!seo.hidden) annotateSEO()
  }
  const tabs = new MutationObserver(refresh)
  ;[ai,seo].forEach(el => tabs.observe(el, {attributes:true, attributeFilter:['hidden']}))
  seo.addEventListener('rankchange', refresh)
  motion.addEventListener('change', refresh)
  refresh()
})()

;(()=>{
 const area=document.getElementById('price'),left=area.querySelector('.titles'),profile=document.getElementById('profile'),grid=left.parentElement,header=document.querySelector('header')
 const wide=matchMedia('(min-width:1024px)')
 function place(){
  const dest=wide.matches?left:grid
  if(profile.parentElement!==dest){
   const focus=profile.contains(document.activeElement)?document.activeElement:null
   dest.append(profile)
   if(focus){
     focus.focus({preventScroll:true})
     requestAnimationFrame(()=>{
       const rect=focus.getBoundingClientRect()
       if(rect.top<header.offsetHeight||rect.bottom>innerHeight)focus.scrollIntoView({block:'center'})
     })
   }
  }
  const room=innerHeight-header.getBoundingClientRect().height-56
  left.classList.toggle('float',wide.matches && left.getBoundingClientRect().height<=room)
 }
 function position(){
  if(location.hash!=='#profile')return
  requestAnimationFrame(()=>{
    if(location.hash!=='#profile')return
    const target=left.classList.contains('float')?left:profile
    target.scrollIntoView({block:'start'})
    profile.focus({preventScroll:true})
  })
 }
 document.querySelectorAll('a[href="#profile"]').forEach(link=>link.addEventListener('click',()=>{if(location.hash==='#profile')position()}))
 place()
 if(window.ResizeObserver){
  const observer=new ResizeObserver(place)
  observer.observe(left);observer.observe(header)
 }
 window.addEventListener('resize',place)
 window.addEventListener('hashchange',position)
 window.addEventListener('pageshow',position)
})()

;(()=>{
 const header=document.querySelector('header')
 const links=Array.from(document.querySelectorAll('header a:not(.brand):not(.consult), #drawer nav a'))
 const parts=Array.from(document.querySelectorAll('main>section[id]'))
 const cta=header.querySelector('.consult')
 const trial=document.querySelector('.trial a')
 const destinations={new:'無料相談',seo:'無料診断',ai:'無料診断',lp:'無料相談',paid:'無料相談',app:'無料相談',advisor:'無料相談'}
 const choice=document.querySelector('#topic')
 const personal=document.querySelector('.bio-link')
 let quoteFocus=''
 document.querySelector('.rates').addEventListener('change',event=>{
   quoteFocus=event.target.closest('.estimate')?.dataset.kind||''
   schedule()
 })
 window.addEventListener('topicchange',()=>{quoteFocus=''})
 let priceTouched=false
 let expanded=[]
 window.addEventListener('hashchange',()=>{priceTouched=false})
 for(const row of document.querySelectorAll('.rates>details')){
   function activate(){
     priceTouched=true
     expanded=expanded.filter(item=>item!==row)
     if(row.open){
       expanded.push(row)
       if(!row.querySelector('.estimate')||row.querySelector('.estimate').dataset.kind!==quoteFocus)quoteFocus=''
     }
     schedule()
   }
   row.addEventListener('toggle',activate)
   row.addEventListener('change',activate)
 }
 window.addEventListener('topicchange',schedule)
 window.addEventListener('hashchange',schedule)
 let pinned=0, raf=0
 function highlight(){
   raf=0
   let key=''
   for(const part of parts)if(!part.hidden&&part.getBoundingClientRect().top<=pinned+Math.min(130,innerHeight*.28))key='#'+part.id
   const profile=document.querySelector('#profile')
   const bounds=profile.getBoundingClientRect()
   if(key==='#price' && (profile.closest('.titles')?!priceTouched&&location.hash==='#profile'&&bounds.top<innerHeight&&bounds.bottom>pinned:bounds.top<pinned+134))key='#profile'
   const selected=choice.value==='general'||choice.value.startsWith('need')?'':choice.value
   const pricing=quoteFocus||expanded.at(-1)?.querySelector('.new-route')?.hash.slice(9)
   const comparing=document.querySelector('#compare-cost').getBoundingClientRect().top<pinned+110
   const saved=['#profile','#process','#faq','#diagnosis'].includes(key)&&quoteFocus
   cta.toggleAttribute('data-path',key==='#services')
   const topic=key==='#services'?'':saved||(key==='#works'?'new':key==='#search'?trial.hash.slice(9):
     key==='#price'?(comparing?'':pricing||''):selected)
   const livePrice=saved||(key==='#price' && !comparing && pricing)
   const personalTopic=livePrice||quoteFocus||selected
   personal.toggleAttribute('data-pricing',!!(livePrice||quoteFocus))
   const personalTarget=personalTopic?'#prepare-'+personalTopic:'#prepare'
   if(personal.hash!==personalTarget)personal.setAttribute('href',personalTarget)
   cta.toggleAttribute('data-showcase',key==='#works')
   cta.toggleAttribute('data-pricing',key==='#price'||!!saved)
   const dest=topic?'#prepare-'+topic:'#prepare'
   if(cta.hash!==dest){
     cta.setAttribute('href',dest)
     cta.firstChild.data=destinations[topic]||'無料相談'
   }
   for(const a of links) {
     if(a.hash===key)a.setAttribute('aria-current','location')
     else a.removeAttribute('aria-current')
   }
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(highlight)}
 function fit(){
   const h=Math.ceil(header.getBoundingClientRect().height)
   pinned=innerHeight>=520&&h<Math.min(119,innerHeight*.2)?h:0
   header.classList.toggle('pin',!!pinned)
   document.documentElement.style.setProperty('--rail-height',pinned+'px')
   schedule()
 }
 if(window.ResizeObserver)new ResizeObserver(fit).observe(header)
 cta.addEventListener('blur',schedule)
 new MutationObserver(schedule).observe(trial,{attributes:true,attributeFilter:['href']})
 window.addEventListener('resize',fit)
 window.addEventListener('scroll',schedule,{passive:true})
 fit()
})()

;(()=>{
 const row=document.querySelector('.situations')
 const buttons=[...row.querySelectorAll('button')]
 const contact=document.querySelector('.concern-link')
 const header=document.querySelector('header .consult')
 const select=(i,explicit=false)=>{
   buttons.forEach((button,index)=>{
    document.getElementById(button.getAttribute('aria-controls')).hidden=index!==i
    button.setAttribute('aria-pressed',String(i===index))
   })
   contact.dataset.concern=String(i)
   if(explicit){
    header.dataset.concern=String(i)
    window.dispatchEvent(new CustomEvent('concernchange',{detail:String(i)}))
   }
 }
 buttons.forEach((button,i)=>button.addEventListener('click',()=>{
   select(i,true)
   if(innerWidth<=900 && row.getBoundingClientRect().bottom>innerHeight*.55)row.scrollIntoView({block:'start'})
 }))
 select(0)
 row.hidden=false
})()
;(()=>{
 const root=document.documentElement,parts=[document.querySelector('#start'),document.querySelector('#consultation')]
 const controls=parts.map(p=>p.querySelector('.motion-control')),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let held=false
 function render(){
    root.classList.toggle('ambient-on',!reduced.matches)
    root.classList.toggle('ambient-stop',held||document.hidden)
    for(const btn of controls){
      btn.hidden=reduced.matches
      btn.toggleAttribute('data-off',held)
      const label=held?'背景の動きを再開する':'背景の動きを止める'
      btn.title=label
      btn.setAttribute('aria-label',label)
    }
 }
 controls.forEach(btn=>btn.addEventListener('click',()=>{held=!held;render()}))
 if(window.IntersectionObserver){
   const watch=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>target.classList.toggle('resting',!isIntersecting)))
   parts.forEach(p=>watch.observe(p))
 }
 reduced.addEventListener('change',render)
 document.addEventListener('visibilitychange',render)
 render()
})()
;(()=>{
 const bar=document.getElementById('point-tabs')
 const tabs=[...bar.querySelectorAll('button')]
 const panels=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')))
 if(!panels.every(Boolean)) return
 function activate(index,move=false){
  tabs.forEach((tab,i)=>{
   tab.setAttribute('aria-selected',String(i===index))
   tab.tabIndex=i===index?0:-1
   panels[i].hidden=i!==index
  })
  if(move) tabs[index].focus({preventScroll:true})
 }
 tabs.forEach((tab,i)=>{
  panels[i].setAttribute('role','tabpanel')
  panels[i].setAttribute('aria-labelledby',tab.id)
  tab.addEventListener('click',()=>activate(i))
  tab.addEventListener('keydown',e=>{
   const k={Home:0,End:tabs.length-1,ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length}[e.key]
   if(k===undefined)return
   e.preventDefault()
   activate(k,true)
  })
 })
 activate(0)
 bar.hidden=false
})()
;(()=>{
 const section=document.getElementById('experience')
 if(!section || !window.IntersectionObserver) return
 const watch=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('ambient-stop')){
   section.classList.add('in-view')
   setTimeout(()=>section.classList.remove('in-view'),850)
  }
  watch.disconnect()
 },{threshold:.32})
 watch.observe(section)
})()
