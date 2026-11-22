'use client';
import {useEffect,useState,useRef} from 'react';
import {Search,Gamepad2,Heart,Compass,Star,ArrowUpRight,Plus,X,SlidersHorizontal,Shield,BookOpen,Trash2,Pencil,Check} from 'lucide-react';
import {catalog} from '../lib/catalog';
const genres=['Action','Adventure','RPG','Racing','Simulation','Strategy'];const platforms=['PC','PlayStation','Xbox','Switch'];

// Local cover photos: put these files inside public/games/.
// Other games keep their original symbol artwork automatically.
const gameCovers: Record<string, string> = {
  'Echoes of the Wild': '/games/echoes-of-the-wild.jpg',
  'Iron Kingdoms': '/games/iron-kingdoms.jpg',
  'Moss & Meadow': '/games/moss-meadow.jpg',
  'Neon Drift': '/games/neon-drift.jpg',
  'Orbital Zero': '/games/orbital-zero.jpg',
  'The Deep Below': '/games/the-deep-below.jpg',
};

export default function Home(){
  const [loadedCovers, setLoadedCovers] = useState<Record<string, boolean>>({});
  const [uploadingCover, setUploadingCover] = useState(false);
  function coverFor(g: any): string {
    return (typeof g.image_url === 'string' && g.image_url) || gameCovers[g.title] || '';
  }
  async function uploadGameCover(file: File) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setNotice('Please choose a JPG, PNG or WebP image up to 2 MB.');
      return;
    }
    setUploadingCover(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const response = await fetch('/api/game-cover', { method: 'POST', body: form });
      const json: any = await response.json();
      if (!response.ok) throw Error(json.error || 'Photo upload failed.');
      setEditing((prev: any) => prev ? { ...prev, image_url: json.url } : prev);
      setNotice('Cover uploaded. Click Save game to attach it to this game.');
    } catch (e: any) {
      setNotice(e.message || 'Photo upload failed.');
    } finally {
      setUploadingCover(false);
    }
  }
 const [data,setData]=useState<any>({games:catalog,reviews:[],wishlist:[],user:null,users:[]});const [loaded,setLoaded]=useState(false);const [loadError,setLoadError]=useState(false);const saving=useRef(false);const [view,setView]=useState('Discover');const [q,setQ]=useState('');const [genre,setGenre]=useState('All genres');const [platform,setPlatform]=useState('All platforms');const [sort,setSort]=useState('Featured');const [selected,setSelected]=useState<any>(null);const [editing,setEditing]=useState<any>(null);const [notice,setNotice]=useState('');const [busy,setBusy]=useState(false);const [rating,setRating]=useState(5);const [body,setBody]=useState('');
 async function refresh(){try{const r=await fetch('/api/shelf',{signal:AbortSignal.timeout(15000)});const d:any=await r.json();if(!r.ok)throw Error(d.error||'Could not load your shelf.');setData(d);setLoaded(true);setLoadError(false);return true;}catch(e:any){setLoadError(true);setLoaded(true);setNotice(e.name==='TimeoutError'?'Loading timed out. Please retry.':e.message);return false;}}
 useEffect(()=>{refresh();},[]);
 useEffect(()=>{if(!selected&&!editing)return;const previous=document.activeElement as HTMLElement;const overflow=document.body.style.overflow;document.body.style.overflow='hidden';const dialog=document.querySelector<HTMLElement>('[role="dialog"]');dialog?.querySelector<HTMLElement>('button,input,textarea,select,a[href]')?.focus();const f=(e:KeyboardEvent)=>{if(e.key==='Escape'){setSelected(null);setEditing(null)}if(e.key==='Tab'&&dialog){const items=Array.from(dialog.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),textarea,select:not(:disabled),a[href]'));const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}};document.addEventListener('keydown',f);return()=>{document.removeEventListener('keydown',f);document.body.style.overflow=overflow;previous?.focus()}},[!!selected,!!editing]);
 async function act(d:any){if(saving.current)return false;saving.current=true;setBusy(true);try{const r=await fetch('/api/shelf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});const j:any=await r.json();if(!r.ok)throw Error(j.error||'Unable to save.');const refreshed=await refresh();setNotice(refreshed?'Changes saved.':'Changes saved, but your shelf could not refresh. Please retry loading.');return true;}catch(e:any){setNotice(e.message);return false;}finally{saving.current=false;setBusy(false);}}
 const user=data.user,canEdit=['Admin','Editor'].includes(user?.role),admin=user?.role==='Admin';
 function open(g:any){if(!g)return;setNotice('');setSelected(g);const r=data.reviews.find((r:any)=>r.game_id===g.id&&r.user_id===user?.id);setRating(r?.rating||5);setBody(r?.body||'');}
 function saveWish(id:string){if(!user){setNotice('Sign in to save games.');return;}act({action:'wishlist',id,saved:!data.wishlist.includes(id)});}
 const score=(id:string)=>{const a=data.reviews.filter((r:any)=>r.game_id===id);return a.length?(a.reduce((s:number,r:any)=>s+r.rating,0)/a.length).toFixed(1):null;};
 let games=data.games.filter((g:any)=>(view!=='Wishlist'||data.wishlist.includes(g.id))&&g.title.toLowerCase().includes(q.trim().toLowerCase())&&(genre==='All genres'||g.genre===genre)&&(platform==='All platforms'||g.platform===platform));
 if(sort==='Title A–Z')games.sort((a:any,b:any)=>a.title.localeCompare(b.title));if(sort==='Top rated')games.sort((a:any,b:any)=>Number(score(b.id))-Number(score(a.id)));if(sort==='Newest')games.sort((a:any,b:any)=>b.year-a.year);
 function reset(){setQ('');setGenre('All genres');setPlatform('All platforms');}
 return <div className="app"><aside><a className="brand" href="/"><span><Gamepad2 size={25}/></span>GameShelf<span className="brand-dot">.</span></a><p className="nav-label">YOUR PLAYGROUND</p><nav>{[['Discover',Compass],['Wishlist',Heart],['My reviews',BookOpen]].map(([label,Icon]:any)=><button key={label} className={view===label?'active':''} onClick={()=>{setView(label);reset()}}><Icon size={19}/>{label}{label==='Wishlist'&&<em>{data.wishlist.length}</em>}</button>)}{canEdit&&<button className={view==='Manage games'?'active':''} onClick={()=>setView('Manage games')}><SlidersHorizontal size={19}/>Manage games</button>}{admin&&<button className={view==='Members'?'active':''} onClick={()=>setView('Members')}><Shield size={19}/>Members</button>}</nav><div className="side-note"><div className="little-orbit">✦</div><h3>Less scrolling.<br/>More playing.</h3><p>Your next favorite game<br/>starts here.</p></div><div className="side-bottom"><span className="live-dot"/>Independent game discovery<p>Demo catalog · Original game concepts</p></div></aside>
 <div className="workspace"><header><div className="breadcrumb">Explore <span>/</span> <b>{view}</b></div><div className="account">{user?<><div className="avatar">{user.name.slice(0,1).toUpperCase()}</div><div><strong>{user.name}</strong><small>{user.role}</small></div><button className="signin" onClick={async()=>{const r=await fetch("/api/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"logout"})});if(r.ok)window.location.href="/login";else setNotice("Sign out failed. Please retry.")}}>Sign out</button></>:<a className="signin" href="/login" target="_top">Sign in <ArrowUpRight size={15}/></a>}</div></header>
 <main>{loadError&&<div className="notice" role="alert">Your shelf could not load. <button className="outline" onClick={()=>refresh()}>Retry loading</button></div>}{notice&&<div className="notice" role="status">{notice}<button aria-label="Dismiss message" onClick={()=>setNotice('')}><X size={16}/></button></div>}
 {view==='Discover'&&<><section className="hero"><div className="hero-text"><span className="eyebrow"><span/>THE NEXT GAME IS OUT THERE</span><h1>Find your next<br/><i>obsession.</i></h1><p>Discover new worlds. Share honest reviews.<br/>Build a shelf that’s entirely yours.</p><button className="primary" onClick={()=>document.getElementById('catalog')?.scrollIntoView({behavior:'smooth'})}>Explore the collection <ArrowUpRight size={18}/></button></div><div className="hero-caption"><span>IN THE SPOTLIGHT</span><strong>NEON DRIFT</strong><small>Original demo game concept</small></div><div className="hero-count">EXPLORE <span>/ PLAY</span></div></section><div className="discover-line"><span><Gamepad2 size={16}/> A place for every kind of player</span><span>Discover it. Review it. Keep it.</span></div></>}
 {['Discover','Wishlist','Manage games'].includes(view)&&<section id="catalog"><div className="section-heading"><div><span className="eyebrow muted">{view==='Wishlist'?'SAVED FOR LATER':'CURATE YOUR NEXT ADVENTURE'}</span><h2>{view==='Discover'?'The collection':view} <small>{games.length}</small></h2></div>{canEdit&&<button className="outline" onClick={()=>setEditing({title:'',genre:'Action',platform:'PC',year:2026,description:''})}><Plus size={16}/>Add game</button>}</div><div className="filters"><label className="search"><Search size={18}/><input aria-label="Search games" placeholder="Search games…" value={q} onChange={e=>setQ(e.target.value)}/>{q&&<button aria-label="Clear search" onClick={()=>setQ('')}><X size={15}/></button>}</label><select aria-label="Filter by genre" value={genre} onChange={e=>setGenre(e.target.value)}>{['All genres',...genres].map(x=><option key={x}>{x}</option>)}</select><select aria-label="Filter by platform" value={platform} onChange={e=>setPlatform(e.target.value)}>{['All platforms',...platforms].map(x=><option key={x}>{x}</option>)}</select><select aria-label="Sort games" value={sort} onChange={e=>setSort(e.target.value)}>{['Featured','Title A–Z','Top rated','Newest'].map(x=><option key={x}>{x}</option>)}</select></div><div className="genre-tabs">{['All genres',...genres].map(x=><button className={genre===x?'chosen':''} key={x} onClick={()=>setGenre(x)}>{x==='All genres'?'All games':x}</button>)}</div><div className="grid">{games.map((g:any,i:number)=><article className="card" key={g.id}><button
  className={'poster poster-'+g.id}
  style={{'--accent':g.color, position:'relative', overflow:'hidden', isolation:'isolate'} as any}
  onClick={()=>open(g)}
  aria-label={'View '+g.title}
>
  {coverFor(g) && <img
    src={coverFor(g)}
    alt=""
    loading="lazy"
    decoding="async"
    onLoad={()=>setLoadedCovers(prev=>prev[coverFor(g)] ? prev : {...prev,[coverFor(g)]:true})}
    onError={()=>setLoadedCovers(prev=>prev[coverFor(g)]===false ? prev : {...prev,[coverFor(g)]:false})}
    style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',objectPosition:'center',zIndex:0,opacity:loadedCovers[coverFor(g)]?1:0,pointerEvents:'none'}}
  />}
  {loadedCovers[coverFor(g)] && <span
    aria-hidden="true"
    style={{position:'absolute',inset:0,zIndex:1,pointerEvents:'none',background:'linear-gradient(180deg,rgba(5,9,14,.04) 0%,rgba(5,9,14,.18) 45%,rgba(5,9,14,.9) 100%)'}}
  />}
  <span className="poster-genre" style={loadedCovers[coverFor(g)]?{position:'relative',zIndex:2,color:'#ffffff',textShadow:'0 1px 8px rgba(0,0,0,.85)'}:undefined}>{g.genre.toUpperCase()}</span>
  <div className="poster-art" style={loadedCovers[coverFor(g)]?{opacity:0}:undefined}>
    <span className="orbit"/>
    <span className="monogram">{g.symbol}</span>
    <span className="crosshair">+</span>
  </div>
  <strong style={loadedCovers[coverFor(g)]?{position:'relative',zIndex:2,color:'#ffffff',textShadow:'0 2px 12px rgba(0,0,0,.85)'}:undefined}>{g.title}</strong>
  <span className="poster-year" style={loadedCovers[coverFor(g)]?{position:'relative',zIndex:2,color:'#ffffff',textShadow:'0 1px 8px rgba(0,0,0,.85)'}:undefined}>{g.year}</span>
</button><button disabled={busy} className={'heart '+(data.wishlist.includes(g.id)?'saved':'')} aria-label={(data.wishlist.includes(g.id)?'Remove ':'Save ')+g.title} onClick={()=>saveWish(g.id)}><Heart size={17} fill={data.wishlist.includes(g.id)?'currentColor':'none'}/></button><div className="card-body"><div className="card-top"><span>{g.platform}</span><span className="score"><Star size={13}/>{score(g.id)||'Not rated'}</span></div><button className="card-title" onClick={()=>open(g)}>{g.title}<ArrowUpRight size={17}/></button><p>{g.genre} <span>·</span> {g.year}</p>{view==='Manage games'&&<div className="row"><button className="outline" onClick={()=>setEditing({...g})}><Pencil size={14}/>Edit</button>{canEdit&&<button className="danger" onClick={()=>{if(confirm('Delete '+g.title+' and its reviews?'))act({action:'deleteGame',id:g.id})}}><Trash2 size={14}/>Delete</button>}</div>}</div></article>)}</div>{!games.length&&<div className="empty"><Heart size={32}/><h3>{view==='Wishlist'?'Your next adventure belongs here':'No games found'}</h3><p>{view==='Wishlist'?'Tap the heart on a game to keep it on your wishlist.':'Try another search or clear your filters.'}</p><button className="outline" onClick={()=>{reset();if(view==='Wishlist')setView('Discover')}}>{view==='Wishlist'?'Discover games':'Clear filters'}</button></div>}</section>}
 {view==='My reviews'&&<section><div className="section-heading"><h2>My reviews</h2></div>{data.reviews.filter((r:any)=>r.user_id===user?.id).map((r:any)=><div className="review" key={r.id}><span className="score">{'★'.repeat(r.rating)}</span><h3>{data.games.find((g:any)=>g.id===r.game_id)?.title}</h3><p>{r.body}</p><button className="outline" onClick={()=>open(data.games.find((g:any)=>g.id===r.game_id))}>Edit review</button></div>)}{!data.reviews.some((r:any)=>r.user_id===user?.id)&&<div className="empty"><BookOpen size={32}/><h3>Your perspective matters</h3><p>Open a game and share your first review.</p><button className="primary" onClick={()=>setView('Discover')}>Find a game</button></div>}</section>}
 {view==='Members'&&admin&&<section><h2>Community members</h2><p className="sub">New members start as Gamers. Editors manage the catalog. Admins manage access.</p><div className="member-table">{data.users.map((u:any)=><div key={u.id}><div className="member-identity"><strong>{u.name}{u.id===user.id&&<small> (you)</small>}</strong><small>{u.email}</small></div><span>{u.role}</span><select aria-label={'Role for '+u.name} disabled={u.id===user.id||busy} value={u.role} onChange={e=>act({action:'role',id:u.id,role:e.target.value})}>{['Gamer','Editor','Admin'].map(r=><option key={r}>{r}</option>)}</select></div>)}</div><p className="sub">Your own Admin role is protected. New registrations always start as Gamers.</p></section>}
 <footer><span>GameShelf<span className="brand-dot">.</span></span><p>Made for the love of games.</p><small>{loadError?'Shelf unavailable — retry above.':loaded?'Your reviews. Your wishlist. Your shelf.':'Loading your shelf…'}</small></footer></main></div>
 {selected&&<div className="overlay" onClick={()=>setSelected(null)}><section className="modal" role="dialog" aria-modal="true" aria-label={selected.title} onClick={e=>e.stopPropagation()}><button className="close" aria-label="Close game" onClick={()=>setSelected(null)}><X/></button><span className="eyebrow">{selected.genre} / {selected.platform}</span><h2>{selected.title}</h2><p className="description">{selected.description}</p><div className="row"><span>{selected.year}</span><span className="score"><Star size={17}/>{score(selected.id)||'No ratings yet'}</span><button disabled={busy} className="outline" onClick={()=>saveWish(selected.id)}><Heart size={16}/>{data.wishlist.includes(selected.id)?'Saved to wishlist':'Add to wishlist'}</button></div><hr/><h3>Community reviews</h3><p className="sub">Demo reviews are fictional sample feedback on original game concepts. Ratings include demo reviews.</p>{data.reviews.filter((r:any)=>r.game_id===selected.id).map((r:any)=><div className="review" key={r.id}><div className="row"><strong>{r.name}</strong>{r.user_id.startsWith("demo-reviewer-")&&<small className="demo-badge">Demo review</small>}<span className="score">{'★'.repeat(r.rating)}</span>{(admin||r.user_id===user?.id)&&<button aria-label="Delete review" onClick={()=>{if(confirm('Delete this review?'))act({action:'deleteReview',id:r.id})}}><Trash2 size={16}/></button>}</div><p>{r.body}</p></div>)}{!data.reviews.some((r:any)=>r.game_id===selected.id)&&<p className="sub">No reviews yet. Start the conversation.</p>}{user?<form onSubmit={async e=>{e.preventDefault();await act({action:'review',gameId:selected.id,rating,body})}}><h3>Your review</h3><div className="stars" aria-label="Rating">{[1,2,3,4,5].map(n=><button key={n} type="button" aria-label={n+' stars'} aria-pressed={rating===n} onClick={()=>setRating(n)}><Star size={25} fill={n<=rating?'currentColor':'none'}/></button>)}</div><textarea aria-label="Your review" required minLength={10} maxLength={2000} value={body} placeholder="What stood out? Share your honest thoughts…" onChange={e=>setBody(e.target.value)}/><button className="primary" disabled={busy}>{busy?'Saving…':'Save review'}</button></form>:<a className="primary" href="/login" target="_top">Sign in to write a review</a>}{notice&&<p role="status" className="sub">{notice}</p>}</section></div>}
 {editing&&<div className="overlay"><section className="modal" role="dialog" aria-modal="true" aria-label="Game editor"><button className="close" aria-label="Close editor" onClick={()=>setEditing(null)}><X/></button><h2>{editing.id?'Edit game':'Add a game'}</h2><form onSubmit={async e=>{e.preventDefault();if(await act({action:'saveGame',...editing}))setEditing(null)}}><label>Title<input required minLength={2} maxLength={90} value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value})}/></label><div className="form-grid"><label>Genre<select value={editing.genre} onChange={e=>setEditing({...editing,genre:e.target.value})}>{genres.map(x=><option key={x}>{x}</option>)}</select></label><label>Platform<select value={editing.platform} onChange={e=>setEditing({...editing,platform:e.target.value})}>{platforms.map(x=><option key={x}>{x}</option>)}</select></label></div><label>Release year<input type="number" min="1970" max="2100" required value={editing.year} onChange={e=>setEditing({...editing,year:Number(e.target.value)})}/></label><label>Description<textarea required minLength={15} maxLength={2000} value={editing.description} onChange={e=>setEditing({...editing,description:e.target.value})}/></label>
<label>Cover image URL (optional)<input type="text" maxLength={1024} placeholder="https://... or /games/cover.jpg" value={editing.image_url || ''} onChange={e=>setEditing({...editing,image_url:e.target.value})}/></label>
<label>Or upload a photo (JPG / PNG / WebP, max 2 MB)<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy||uploadingCover} onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void uploadGameCover(file);}}/></label>
{uploadingCover&&<p className="sub" role="status">Uploading cover…</p>}
{editing.image_url&&<img src={editing.image_url} alt="Game cover preview" style={{width:'100%',maxHeight:210,objectFit:'cover',borderRadius:12}}/>}
<button type="button" className="outline" onClick={()=>setEditing({...editing,image_url:''})}>Remove cover</button>
<button disabled={busy||uploadingCover} className="primary">{busy?'Saving…':'Save game'}</button>{notice&&<p role="status" className="sub">{notice}</p>}</form></section></div>}
 </div>;
}
