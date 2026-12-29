import { createServer } from 'node:http'
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto'
import { readFileSync, existsSync } from 'node:fs'
import { dirname, extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'
import { CATEGORIES } from '../src/constants/index.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required. Add your Supabase PostgreSQL connection string to .env.')
const aiApiKey=process.env.AI_API_KEY
const aiBaseUrl=(process.env.AI_API_BASE_URL||'https://openrouter.ai/api/v1').replace(/\/$/,'')
const aiModel=process.env.AI_MODEL||'openrouter/free'
const aiHeaders={Authorization:`Bearer ${aiApiKey||''}`,'Content-Type':'application/json',...(aiBaseUrl.includes('openrouter.ai')?{'HTTP-Referer':process.env.APP_PUBLIC_URL||'http://localhost:5173','X-Title':'CivicFix Setu'}:{})}
const storageConfig={url:process.env.SUPABASE_URL?.replace(/\/$/,''),key:process.env.SUPABASE_SERVICE_ROLE_KEY,bucket:process.env.SUPABASE_STORAGE_BUCKET||'civicfix-issue-photos'}
if(process.env.NODE_ENV==='production'&&(!storageConfig.url||!storageConfig.key))throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required in production for issue photo uploads.')
const { Pool } = pg
const ssl = { rejectUnauthorized: true }
if (process.env.DATABASE_SSL_ROOT_CERT) {
  const certificate = process.env.DATABASE_SSL_ROOT_CERT.trim()
  ssl.ca = certificate.startsWith('-----BEGIN CERTIFICATE-----') ? certificate : readFileSync(resolve(root, certificate), 'utf8')
}
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10, idleTimeoutMillis: 30000, connectionTimeoutMillis: 10000, ssl })
pool.on('error', (error) => console.error('PostgreSQL pool error:', error))
const schema = readFileSync(resolve(root, 'server/schema.sql'), 'utf8')
await pool.query(schema)
const sql = (statement) => { let index = 0; return statement.replace(/\?/g, () => `$${++index}`) }
const db = {
  prepare(statement) {
    const text = sql(statement)
    return {
      async get(...values) { return (await pool.query(text, values)).rows[0] },
      async all(...values) { return (await pool.query(text, values)).rows },
      async run(...values) { return pool.query(text, values) },
    }
  },
}
const categorySeed=await db.prepare('SELECT value FROM app_meta WHERE key=?').get('categories-v1')
if(!categorySeed){
  for (let sortOrder=0; sortOrder<CATEGORIES.length; sortOrder++) {
    const category=CATEGORIES[sortOrder]
    await db.prepare('INSERT INTO categories(id,name,icon,enabled,sort_order) VALUES(?,?,?,?,?) ON CONFLICT (id) DO NOTHING').run(category.id,category.name,category.icon,true,sortOrder)
  }
  await db.prepare('INSERT INTO app_meta(key,value) VALUES(?,?) ON CONFLICT(key) DO NOTHING').run('categories-v1','done')
}
const now = () => new Date().toISOString()
const id = (prefix) => `${prefix}_${randomBytes(12).toString('hex')}`
await db.prepare('DELETE FROM sessions WHERE expires_at<=?').run(now())
const attemptBuckets = new Map()
function rateLimit(key, maximum, interval) {
  const cutoff = Date.now() - interval
  const recent = (attemptBuckets.get(key) || []).filter((stamp) => stamp > cutoff)
  if (recent.length >= maximum) throw Object.assign(new Error('Too many attempts. Please wait a while and try again.'), { status: 429 })
  recent.push(Date.now())
  attemptBuckets.set(key, recent)
}
const safeUser = (user) => user && ({ id: user.id, name: user.name, email: user.email, role: user.role, city: user.city, department: user.department, bio: user.bio || '', status: user.status, joinedAt: user.created_at, avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name)}`, impactScore: 0, badges: [] })
const hashPassword = (password, salt = randomBytes(16).toString('hex')) => `${salt}:${scryptSync(password, salt, 64).toString('hex')}`
function passwordMatches(password, stored) {
  if (!stored?.includes(':')) return false
  const [salt, digest] = stored.split(':')
  const actual = scryptSync(password, salt, 64)
  const expected = Buffer.from(digest, 'hex')
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

if (process.env.CIVICFIX_ADMIN_EMAIL && process.env.CIVICFIX_ADMIN_PASSWORD) {
  if (process.env.CIVICFIX_ADMIN_PASSWORD.length < 14) throw new Error('CIVICFIX_ADMIN_PASSWORD must be at least 14 characters.')
  const email=process.env.CIVICFIX_ADMIN_EMAIL.trim().toLowerCase()
  await db.prepare('INSERT INTO users (id,name,email,password_hash,role,city,status,created_at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT (email) DO NOTHING')
    .run(id('user'),process.env.CIVICFIX_ADMIN_NAME||'CivicFix Administrator',email,hashPassword(process.env.CIVICFIX_ADMIN_PASSWORD),'ADMIN',process.env.CIVICFIX_ADMIN_CITY||'','ACTIVE',now())
}

const decodeJson = (value) => typeof value === 'string' ? JSON.parse(value) : value
const issueFromRow = (row) => row && ({
  id: row.id, title: row.title, description: row.description, category: row.category, severity: row.severity,
  categoryName: row.category_name || row.category,
  priority: row.priority, status: row.status, images: decodeJson(row.images), latitude: row.latitude, longitude: row.longitude,
  address: row.address, city: row.city, state: row.state, reportedBy: row.reported_by, reportedByName: row.reported_by_name,
  reportedAt: row.reported_at, updatedAt: row.updated_at, upvotes: row.upvotes, commentCount: row.comment_count,
  followers: row.followers, assignedAuthority: row.assigned_authority, department: row.department, history: decodeJson(row.history),
})
async function oneIssue(issueId) { return await db.prepare('SELECT i.*,c.name AS category_name FROM issues i LEFT JOIN categories c ON c.id=i.category WHERE i.id=?').get(issueId) }
async function addNotification(userId, title, issueId) {
  await db.prepare('INSERT INTO notifications (id,user_id,title,issue_id,created_at) VALUES (?,?,?,?,?)').run(id('notif'),userId,title,issueId,now())
}
async function recordAudit(action, actor, entity='') {
  await db.prepare('INSERT INTO audit_logs(id,action,actor,entity,created_at) VALUES(?,?,?,?,?)').run(id('log'),action,actor,entity,now())
}
function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
  res.end(data === null ? '' : JSON.stringify(data))
}
function readBody(req) {
  return new Promise((resolveBody, reject) => {
    let raw = ''; req.on('data', (chunk) => { raw += chunk; if (raw.length > 2_000_000) reject(Object.assign(new Error('Request is too large.'), { status: 413 })) })
    req.on('end', () => { try { resolveBody(raw ? JSON.parse(raw) : {}) } catch { reject(Object.assign(new Error('Request body must be valid JSON.'), { status: 400 })) } })
    req.on('error', reject)
  })
}
function cookieToken(req) {
  const cookie = req.headers.cookie?.split(';').map((v) => v.trim()).find((v) => v.startsWith('civicfix_session='))
  return cookie ? decodeURIComponent(cookie.slice('civicfix_session='.length)) : null
}
async function currentUser(req) {
  const token = cookieToken(req)
  if (!token) return null
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const row = await db.prepare('SELECT users.* FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? AND sessions.expires_at>?').get(tokenHash, now())
  return row?.status === 'ACTIVE' ? row : null
}
function requireUser(user) { if (!user) throw Object.assign(new Error('Please sign in to continue.'), { status: 401 }) }
function requireStaff(user) { requireUser(user); if (!['AUTHORITY','ADMIN'].includes(user.role)) throw Object.assign(new Error('Staff access required.'), { status: 403 }) }
function validateText(value, label, min, max) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) throw Object.assign(new Error(`${label} must be between ${min} and ${max} characters.`), { status: 400 })
  return value.trim()
}
function aiResponseText(result){
  const content=result.output?.flatMap((item)=>item.content||[]).filter((item)=>item.type==='output_text'||item.type==='text').map((item)=>item.text).filter(Boolean).join('\n')
  if(content)return content.trim()
  const choice=result.choices?.[0]?.message?.content
  if(typeof choice==='string')return choice.trim()
  if(Array.isArray(choice))return choice.map((item)=>item.text||'').filter(Boolean).join('\n').trim()
  return ''
}
function checkAiResult(result,feature){
  const providerError=result.error||result.choices?.[0]?.error
  if(providerError){console.error(`${feature} provider error:`,providerError.code||providerError.type||'unknown',providerError.message||'No details');throw Object.assign(new Error(`${feature} could not prepare a reply. Please try again.`),{status:502})}
  if(result.status&&result.status!=='completed'&&result.status!=='succeeded')throw Object.assign(new Error(`${feature} could not prepare a reply (${result.status}). Please try again.`),{status:502})
}
async function storeIssueImages(images,issueId){
  if(!storageConfig.url||!storageConfig.key)return images
  const stored=[]
  for(const image of images){
    const match=image.match(/^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/]+=*)$/)
    if(!match)throw Object.assign(new Error('An uploaded image is invalid.'),{status:400})
    const extension=match[1]==='jpeg'?'jpg':match[1]
    const objectPath=`issues/${issueId}/${randomBytes(12).toString('hex')}.${extension}`
    const encodedPath=objectPath.split('/').map(encodeURIComponent).join('/')
    const response=await fetch(`${storageConfig.url}/storage/v1/object/${encodeURIComponent(storageConfig.bucket)}/${encodedPath}`,{
      method:'POST',headers:{apikey:storageConfig.key,Authorization:`Bearer ${storageConfig.key}`,'Content-Type':`image/${match[1]}`,'x-upsert':'false'},body:Buffer.from(match[2],'base64')
    })
    if(!response.ok){const detail=await response.text();console.error('Supabase Storage upload failed:',response.status,detail.slice(0,500));throw Object.assign(new Error('Photo upload failed. Please try again.'),{status:502})}
    stored.push(`${storageConfig.url}/storage/v1/object/public/${encodeURIComponent(storageConfig.bucket)}/${encodedPath}`)
  }
  return stored
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost')
  const path = url.pathname.replace(/\/$/, '') || '/'
  const method = req.method
  const user = await currentUser(req)
  if (path === '/api/health' && method === 'GET') return send(res,200,{ status: 'ok' })
  if (path === '/api/auth/me' && method === 'GET') return send(res,200,{ user: safeUser(user) })
  if (path === '/api/auth/register' && method === 'POST') {
    rateLimit(`register:${req.socket.remoteAddress}`,12,60*60*1000)
    const body = await readBody(req)
    const name = validateText(body.name,'Name',2,80)
    const email = validateText(body.email,'Email',5,254).toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Object.assign(new Error('Enter a valid email address.'),{status:400})
    const password = validateText(body.password,'Password',10,200)
    const city = validateText(body.city || '','City',1,100)
    const userId = id('user')
    try { await db.prepare('INSERT INTO users (id,name,email,password_hash,role,city,status,created_at) VALUES (?,?,?,?,?,?,?,?)').run(userId,name,email,hashPassword(password),'CITIZEN',city,'ACTIVE',now()) }
    catch { throw Object.assign(new Error('An account with this email already exists.'),{status:409}) }
    await recordAudit('REGISTER',name,userId)
    const token = randomBytes(32).toString('base64url')
    await db.prepare('INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)').run(createHash('sha256').update(token).digest('hex'),userId,new Date(Date.now()+30*86400000).toISOString())
    res.setHeader('Set-Cookie',`civicfix_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${process.env.NODE_ENV==='production'?'; Secure':''}`)
    return send(res,201,{user:safeUser(await db.prepare('SELECT * FROM users WHERE id=?').get(userId))})
  }
  if (path === '/api/auth/login' && method === 'POST') {
    const body = await readBody(req)
    const email = String(body.email || '').trim().toLowerCase()
    rateLimit(`login:${req.socket.remoteAddress}:${email}`,8,15*60*1000)
    const found = await db.prepare('SELECT * FROM users WHERE email=?').get(email)
    if (!found || !passwordMatches(String(body.password || ''),found.password_hash)) throw Object.assign(new Error('Invalid email or password.'),{status:401})
    if (found.status !== 'ACTIVE') throw Object.assign(new Error('This account is suspended.'),{status:403})
    await recordAudit('LOGIN',found.name,found.id)
    const token = randomBytes(32).toString('base64url')
    await db.prepare('INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)').run(createHash('sha256').update(token).digest('hex'),found.id,new Date(Date.now()+30*86400000).toISOString())
    res.setHeader('Set-Cookie',`civicfix_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${process.env.NODE_ENV==='production'?'; Secure':''}`)
    return send(res,200,{user:safeUser(found)})
  }
  if (path === '/api/auth/logout' && method === 'POST') {
    const token = cookieToken(req)
    if (token) await db.prepare('DELETE FROM sessions WHERE token_hash=?').run(createHash('sha256').update(token).digest('hex'))
    if (user) await recordAudit('LOGOUT',user.name,user.id)
    res.setHeader('Set-Cookie','civicfix_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0')
    return send(res,200,{ok:true})
  }
  if (path === '/api/auth/profile' && method === 'PATCH') {
    requireUser(user); const body = await readBody(req)
    const name = body.name === undefined ? user.name : validateText(body.name,'Name',2,80)
    const city = body.city === undefined ? user.city : validateText(body.city,'City',1,100)
    const bio = body.bio === undefined ? user.bio : validateText(body.bio || ' ','Bio',1,501).trim()
    await db.prepare('UPDATE users SET name=?,city=?,bio=? WHERE id=?').run(name,city,bio,user.id)
    return send(res,200,{user:safeUser(await db.prepare('SELECT * FROM users WHERE id=?').get(user.id))})
  }

  if(path==='/api/assistant/issue-draft'&&method==='POST'){
    requireUser(user)
    if(!aiApiKey)throw Object.assign(new Error('AI assistant is not configured yet.'),{status:503})
    rateLimit(`assistant:${user.id}`,8,60*1000)
    const body=await readBody(req)
    const details=[body.title,body.description].filter((value)=>typeof value==='string'&&value.trim()).join('\n')
    const report=validateText(details,'Issue details',5,2500)
    const categories=await db.prepare('SELECT id,name FROM categories WHERE enabled=TRUE ORDER BY sort_order,name').all()
    if(!categories.length)throw Object.assign(new Error('No issue categories are available.'),{status:503})
    const response=await fetch(`${aiBaseUrl}/chat/completions`,{
      method:'POST',headers:aiHeaders,
      body:JSON.stringify({
        model:aiModel,
        messages:[
          {role:'system',content:'You help a citizen write a clear civic issue report. Use only facts the citizen provided; do not invent location, causes, dates, injuries, or impact. Correct spelling and make the description concise and factual. Suggest one category only from the supplied list. Choose severity conservatively: LOW for minor inconvenience, MEDIUM for ordinary maintenance, HIGH for a clear safety concern, CRITICAL only for immediate danger. Return only a JSON object with title, description, categoryId, severity. Keep the response in the same language as the citizen.'},
          {role:'user',content:JSON.stringify({report,categories})},
        ],max_tokens:350,
      }),
    })
    if(!response.ok){const detail=await response.text();console.error('AI issue draft request failed:',response.status,detail.slice(0,500));throw Object.assign(new Error('AI assistant could not prepare a draft. Please try again.'),{status:502})}
    const result=await response.json()
    checkAiResult(result,'Setu draft')
    const output=aiResponseText(result)
    let draft
    try{draft=JSON.parse(output||'')}catch{throw Object.assign(new Error('AI assistant returned an unreadable draft. Please try again.'),{status:502})}
    const category=categories.find((item)=>item.id===draft.categoryId)
    if(!category)throw Object.assign(new Error('AI assistant suggested an unavailable category. Please try again.'),{status:502})
    return send(res,200,{title:validateText(draft.title,'Suggested title',5,120),description:validateText(draft.description,'Suggested description',10,3000),categoryId:category.id,severity:['LOW','MEDIUM','HIGH','CRITICAL'].includes(draft.severity)?draft.severity:'MEDIUM'})
  }
  if(path==='/api/assistant/chat'&&method==='POST'){
    if(!aiApiKey)throw Object.assign(new Error('Setu is not configured yet.'),{status:503})
    rateLimit(`setu:${user?.id||req.socket.remoteAddress}`,12,60*1000)
    const body=await readBody(req)
    if(!Array.isArray(body.messages)||body.messages.length<1)throw Object.assign(new Error('Send a message to Setu.'),{status:400})
    const messages=body.messages.slice(-12).map((message)=>{
      if(!message||!['user','assistant'].includes(message.role))throw Object.assign(new Error('Invalid chat message.'),{status:400})
      return {role:message.role,content:validateText(message.content,'Message',1,1200)}
    })
    if(messages[messages.length-1].role!=='user')throw Object.assign(new Error('Send a new message to Setu.'),{status:400})
    const reportIds=[...new Set(messages.filter((message)=>message.role==='user').flatMap((message)=>message.content.match(/\bCF-\d{4}-[A-F0-9]{6}\b/gi)||[]).map((value)=>value.toUpperCase()))].slice(0,3)
    const reportContext=[]
    for(const reportId of reportIds){
      const row=await oneIssue(reportId)
      reportContext.push(row?{
        id:row.id,title:row.title,description:row.description,category:row.category_name||row.category,
        status:row.status,priority:row.priority,city:row.city,state:row.state,address:row.address,
        reportedAt:row.reported_at,updatedAt:row.updated_at,
      }:{id:reportId,notFound:true})
    }
    const response=await fetch(`${aiBaseUrl}/chat/completions`,{
      method:'POST',headers:aiHeaders,
      body:JSON.stringify({
        model:aiModel,
        instructions:`You are Setu, CivicFix’s friendly civic-help assistant. Help people understand how to use CivicFix, write clear civic issue reports, and understand the app’s report statuses and authority workflow. Reply in the user’s language, keep answers concise and practical. You cannot change, assign, or submit reports. Use the trusted database context below to answer questions about report IDs. If an ID is marked notFound, say you could not find that report. Never invent report details or claim an issue has been resolved unless its status says RESOLVED or CLOSED. Do not reveal personal information. Do not ask for passwords, API keys, or sensitive personal data. If someone describes immediate danger, tell them to contact local emergency services directly; CivicFix is not an emergency service.\n\nTrusted public report context: ${JSON.stringify(reportContext)}`,
        messages:[{role:'system',content:`You are Setu, CivicFix’s friendly civic-help assistant. Help people understand how to use CivicFix, write clear civic issue reports, and understand the app’s report statuses and authority workflow. Reply in the user’s language, keep answers concise and practical. You cannot change, assign, or submit reports. Use the trusted database context below to answer questions about report IDs. If an ID is marked notFound, say you could not find that report. Never invent report details or claim an issue has been resolved unless its status says RESOLVED or CLOSED. Do not reveal personal information. Do not ask for passwords, API keys, or sensitive personal data. If someone describes immediate danger, tell them to contact local emergency services directly; CivicFix is not an emergency service.\n\nTrusted public report context: ${JSON.stringify(reportContext)}`},...messages],max_tokens:400,
      }),
    })
    if(!response.ok){const detail=await response.text();console.error('Setu chat request failed:',response.status,detail.slice(0,500));throw Object.assign(new Error('Setu is temporarily unavailable. Please try again.'),{status:502})}
    const result=await response.json()
    checkAiResult(result,'Setu chat')
    const reply=aiResponseText(result)
    if(!reply){
      console.error('Setu response had no readable text:',JSON.stringify({object:result.object,model:result.model,status:result.status,choices:result.choices?.map((choice)=>({finishReason:choice.finish_reason,messageRole:choice.message?.role,contentType:typeof choice.message?.content,contentTypes:Array.isArray(choice.message?.content)?choice.message.content.map((part)=>part.type||typeof part):undefined,hasRefusal:Boolean(choice.message?.refusal),hasReasoning:Boolean(choice.message?.reasoning)})),outputTypes:result.output?.map((item)=>({type:item.type,contentTypes:item.content?.map((part)=>part.type||typeof part)}))}))
      throw Object.assign(new Error('Setu could not prepare a reply. Please try again.'),{status:502})
    }
    return send(res,200,{reply})
  }

  if (path === '/api/issues' && method === 'GET') {
    let rows = (await db.prepare('SELECT i.*,c.name AS category_name FROM issues i LEFT JOIN categories c ON c.id=i.category ORDER BY i.reported_at DESC').all()).map(issueFromRow)
    for (const key of ['category','status','priority','city']) if (url.searchParams.get(key)) rows = rows.filter((item)=>String(item[key]).toLowerCase()===url.searchParams.get(key).toLowerCase())
    const search = url.searchParams.get('search')?.toLowerCase()
    if (search) rows = rows.filter((item)=>[item.title,item.id,item.city,item.address,item.category].some((v)=>String(v||'').toLowerCase().includes(search)))
    const viewer = user?.id
    if (viewer) for (const item of rows) { item.isUpvoted = Boolean(await db.prepare('SELECT 1 FROM issue_votes WHERE issue_id=? AND user_id=?').get(item.id,viewer)); item.isFollowing = Boolean(await db.prepare('SELECT 1 FROM issue_follows WHERE issue_id=? AND user_id=?').get(item.id,viewer)) }
    return send(res,200,rows)
  }
  if (path === '/api/issues' && method === 'POST') {
    requireUser(user); const body=await readBody(req)
    const title=validateText(body.title,'Title',5,120); const description=validateText(body.description,'Description',10,3000)
    const category=validateText(body.category,'Category',2,80); const city=validateText(body.city || user.city,'City',1,100)
    if (!Array.isArray(body.images) || body.images.length>5 || body.images.some((image)=>typeof image!=='string'||image.length>300000||!/^data:image\/(webp|jpeg|png);base64,/.test(image))) throw Object.assign(new Error('Add up to five valid compressed images.'),{status:400})
    const issueId=`CF-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`; const stamp=now()
    const imageUrls=await storeIssueImages(body.images,issueId)
    const status='PENDING'; const severity=['LOW','MEDIUM','HIGH','CRITICAL'].includes(body.severity)?body.severity:'MEDIUM'
    const priority=severity; const history=[{status,date:stamp,description:'Report submitted and awaiting verification.'}]
    await db.prepare('INSERT INTO issues (id,title,description,category,severity,priority,status,images,latitude,longitude,address,city,state,reported_by,reported_by_name,reported_at,updated_at,followers,history) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(issueId,title,description,category,severity,priority,status,JSON.stringify(imageUrls),Number.isFinite(body.latitude)?body.latitude:null,Number.isFinite(body.longitude)?body.longitude:null,String(body.address||''),city,String(body.state||''),user.id,user.name,stamp,stamp,1,JSON.stringify(history))
    await db.prepare('INSERT INTO issue_follows (issue_id,user_id) VALUES (?,?)').run(issueId,user.id)
    await addNotification(user.id,`Your report ${issueId} has been submitted successfully.`,issueId)
    await recordAudit('ISSUE_CREATED',user.name,issueId)
    return send(res,201,issueFromRow(await oneIssue(issueId)))
  }
  if (path === '/api/issues/mine' && method === 'GET') { requireUser(user); return send(res,200,(await db.prepare('SELECT i.*,c.name AS category_name FROM issues i LEFT JOIN categories c ON c.id=i.category WHERE i.reported_by=? ORDER BY i.reported_at DESC').all(user.id)).map(issueFromRow)) }
  const issueMatch=path.match(/^\/api\/issues\/([^/]+)(?:\/(.*))?$/)
  if (issueMatch) {
    const issueId=decodeURIComponent(issueMatch[1]); const action=issueMatch[2]||''; let issue=issueFromRow(await oneIssue(issueId))
    if (method==='GET' && !action) {
      if (!issue) return send(res,404,{error:'Issue not found.'})
      issue.isUpvoted=Boolean(user && await db.prepare('SELECT 1 FROM issue_votes WHERE issue_id=? AND user_id=?').get(issueId,user.id))
      issue.isFollowing=Boolean(user && await db.prepare('SELECT 1 FROM issue_follows WHERE issue_id=? AND user_id=?').get(issueId,user.id))
      return send(res,200,issue)
    }
    if (method==='DELETE' && !action) { requireUser(user); if(user.role!=='ADMIN') throw Object.assign(new Error('Administrator access required.'),{status:403}); await db.prepare('DELETE FROM issues WHERE id=?').run(issueId); await recordAudit('ISSUE_DELETED',user.name,issueId); return send(res,200,{ok:true}) }
    if (method==='PATCH' && !action) {
      requireUser(user); if (!issue) return send(res,404,{error:'Issue not found.'})
      const body=await readBody(req); const allowed=['status','priority','assignedAuthority','department']; const changes=Object.fromEntries(allowed.filter((key)=>body[key]!==undefined).map((key)=>[key,body[key]]))
      if (changes.assignedAuthority !== undefined) {
        if (!changes.assignedAuthority) {
          changes.assignedAuthority = null
          changes.department = null
        } else {
          const authority = await db.prepare("SELECT id,department FROM users WHERE id=? AND role='AUTHORITY'").get(changes.assignedAuthority)
          if (!authority) throw Object.assign(new Error('Select a valid authority account.'),{status:400})
          changes.department = authority.department || null
        }
      }
      const previousStatus=issue.status
      if (user.role==='CITIZEN' && !(user.id===issue.reportedBy && body.status==='REOPENED' && Object.keys(changes).length===1)) throw Object.assign(new Error('Staff access required.'),{status:403})
      if (user.role==='AUTHORITY') {
        if (issue.assignedAuthority !== user.id) throw Object.assign(new Error('This issue is not assigned to your account.'),{status:403})
        if (changes.priority !== undefined || changes.assignedAuthority !== undefined || changes.department !== undefined) throw Object.assign(new Error('Authorities can only update the status of their assigned issues.'),{status:403})
      }
      if (changes.status && !['PENDING','VERIFIED','ASSIGNED','IN_PROGRESS','RESOLVED','REOPENED','REJECTED','CLOSED'].includes(changes.status)) throw Object.assign(new Error('Invalid issue status.'),{status:400})
      const updatedAt=now(); const history=issue.history||[]
      if (changes.status && changes.status!==issue.status) history.push({status:changes.status,date:updatedAt,description:typeof body.note==='string'&&body.note.trim()?body.note.trim().slice(0,1000):`Status updated by ${user.name}.`})
      else if (typeof body.note==='string'&&body.note.trim()) history.push({status:issue.status,date:updatedAt,description:body.note.trim().slice(0,1000)})
      const columns={status:'status',priority:'priority',assignedAuthority:'assigned_authority',department:'department'}
      const sets=Object.entries(changes).map(([key])=>`${columns[key]}=?`); const values=Object.entries(changes).map(([,value])=>value)
      sets.push('updated_at=?','history=?'); values.push(updatedAt,JSON.stringify(history),issueId)
      await db.prepare(`UPDATE issues SET ${sets.join(',')} WHERE id=?`).run(...values)
      issue=issueFromRow(await oneIssue(issueId))
      if (changes.status && changes.status!==previousStatus) await addNotification(issue.reportedBy,`Your report ${issueId} status changed to ${changes.status.replaceAll('_',' ').toLowerCase()}.`,issueId)
      if(Object.keys(changes).length||body.note)await recordAudit('ISSUE_UPDATED',user.name,issueId)
      return send(res,200,issue)
    }
    if (!issue) return send(res,404,{error:'Issue not found.'})
    if (action==='upvote' && method==='POST') {
      requireUser(user); const had=await db.prepare('SELECT 1 FROM issue_votes WHERE issue_id=? AND user_id=?').get(issueId,user.id)
      if (had) await db.prepare('DELETE FROM issue_votes WHERE issue_id=? AND user_id=?').run(issueId,user.id)
      else await db.prepare('INSERT INTO issue_votes(issue_id,user_id) VALUES(?,?)').run(issueId,user.id)
      await db.prepare('UPDATE issues SET upvotes=upvotes+? WHERE id=?').run(had?-1:1,issueId)
      await recordAudit(had?'UPVOTE_REMOVED':'UPVOTED',user.name,issueId)
      return send(res,200,{issue:issueFromRow(await oneIssue(issueId)),action:had?'removed':'added'})
    }
    if (action==='follow' && method==='POST') {
      requireUser(user); const had=await db.prepare('SELECT 1 FROM issue_follows WHERE issue_id=? AND user_id=?').get(issueId,user.id)
      if (had) await db.prepare('DELETE FROM issue_follows WHERE issue_id=? AND user_id=?').run(issueId,user.id)
      else await db.prepare('INSERT INTO issue_follows(issue_id,user_id) VALUES(?,?)').run(issueId,user.id)
      await db.prepare('UPDATE issues SET followers=GREATEST(0,followers+?) WHERE id=?').run(had?-1:1,issueId)
      await recordAudit(had?'ISSUE_UNFOLLOWED':'ISSUE_FOLLOWED',user.name,issueId)
      return send(res,200,{issue:issueFromRow(await oneIssue(issueId)),action:had?'unfollowed':'followed'})
    }
    if (action==='comments' && method==='GET') return send(res,200,await db.prepare('SELECT id,issue_id AS "issueId",author_id AS "authorId",author_name AS "authorName",text,created_at AS "createdAt" FROM comments WHERE issue_id=? ORDER BY created_at').all(issueId))
    if (action==='comments' && method==='POST') {
      requireUser(user); const body=await readBody(req); const text=validateText(body.text,'Comment',1,1200); const comment={id:id('cmt'),issueId,authorId:user.id,authorName:user.name,text,createdAt:now()}
      await db.prepare('INSERT INTO comments(id,issue_id,author_id,author_name,text,created_at) VALUES(?,?,?,?,?,?)').run(comment.id,issueId,user.id,user.name,text,comment.createdAt)
      await db.prepare('UPDATE issues SET comment_count=comment_count+1,updated_at=? WHERE id=?').run(comment.createdAt,issueId)
      await recordAudit('COMMENT_ADDED',user.name,issueId)
      return send(res,201,comment)
    }
    const commentMatch=action.match(/^comments\/([^/]+)$/)
    if (commentMatch && method==='DELETE') {
      requireUser(user)
      const comment=await db.prepare('SELECT author_id FROM comments WHERE id=? AND issue_id=?').get(commentMatch[1],issueId)
      if (!comment) return send(res,404,{error:'Comment not found.'})
      if (comment.author_id!==user.id && user.role!=='ADMIN') throw Object.assign(new Error('You can only remove your own comment.'),{status:403})
      await db.prepare('DELETE FROM comments WHERE id=?').run(commentMatch[1]); await db.prepare('UPDATE issues SET comment_count=GREATEST(0,comment_count-1) WHERE id=?').run(issueId)
      await recordAudit('COMMENT_DELETED',user.name,issueId)
      return send(res,200,{ok:true})
    }
  }
  if (path === '/api/notifications' && method === 'GET') { requireUser(user); return send(res,200,(await db.prepare('SELECT id,user_id AS "userId",title,issue_id AS "issueId",is_read AS read,created_at AS "createdAt" FROM notifications WHERE user_id=? ORDER BY created_at DESC').all(user.id)).map((n)=>({...n,read:!!n.read}))) }
  if (path.startsWith('/api/notifications/') && path.endsWith('/read') && path.split('/').length===5 && method === 'POST') { requireUser(user); const notificationId=path.split('/')[3]; await db.prepare('UPDATE notifications SET is_read=1 WHERE id=? AND user_id=?').run(notificationId,user.id); return send(res,200,{ok:true}) }
  if (path === '/api/notifications/read' && method === 'POST') { requireUser(user); await db.prepare('UPDATE notifications SET is_read=1 WHERE user_id=?').run(user.id); return send(res,200,{ok:true}) }
  const notificationMatch=path.match(/^\/api\/notifications\/([^/]+)$/)
  if (notificationMatch && method==='DELETE') { requireUser(user); await db.prepare('DELETE FROM notifications WHERE id=? AND user_id=?').run(decodeURIComponent(notificationMatch[1]),user.id); return send(res,200,{ok:true}) }
  if (path === '/api/settings' && method === 'GET') {
    requireUser(user)
    await db.prepare('INSERT INTO user_settings(user_id) VALUES(?) ON CONFLICT(user_id) DO NOTHING').run(user.id)
    const settings=await db.prepare('SELECT theme,language,email_notifications AS "emailNotifications",push_notifications AS "pushNotifications" FROM user_settings WHERE user_id=?').get(user.id)
    return send(res,200,settings)
  }
  if (path === '/api/settings' && method === 'PATCH') {
    requireUser(user); const body=await readBody(req)
    const current=await db.prepare('SELECT theme,language,email_notifications AS "emailNotifications",push_notifications AS "pushNotifications" FROM user_settings WHERE user_id=?').get(user.id)
    const settings={theme:current?.theme||'system',language:current?.language||'en',emailNotifications:current?.emailNotifications??true,pushNotifications:current?.pushNotifications??true}
    if(body.theme!==undefined){if(!['light','dark','system'].includes(body.theme))throw Object.assign(new Error('Invalid theme.'),{status:400});settings.theme=body.theme}
    if(body.language!==undefined){if(!['en','hi'].includes(body.language))throw Object.assign(new Error('Invalid language.'),{status:400});settings.language=body.language}
    for(const key of ['emailNotifications','pushNotifications'])if(body[key]!==undefined){if(typeof body[key]!=='boolean')throw Object.assign(new Error(`Invalid ${key} setting.`),{status:400});settings[key]=body[key]}
    await db.prepare('INSERT INTO user_settings(user_id,theme,language,email_notifications,push_notifications) VALUES(?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET theme=EXCLUDED.theme,language=EXCLUDED.language,email_notifications=EXCLUDED.email_notifications,push_notifications=EXCLUDED.push_notifications').run(user.id,settings.theme,settings.language,settings.emailNotifications,settings.pushNotifications)
    return send(res,200,settings)
  }
  const analyticsMatch=path.match(/^\/api\/analytics\/([^/]+)$/)
  if(analyticsMatch&&method==='GET'){
    const metric=analyticsMatch[1]
    if(metric==='overview'){
      requireUser(user);if(user.role!=='ADMIN')throw Object.assign(new Error('Administrator access required.'),{status:403})
      const overview=await db.prepare("SELECT COUNT(*)::int AS total,COUNT(*) FILTER(WHERE status IN ('RESOLVED','CLOSED'))::int AS resolved,COUNT(*) FILTER(WHERE status NOT IN ('RESOLVED','CLOSED','REJECTED'))::int AS open,COUNT(*) FILTER(WHERE priority='CRITICAL' AND status NOT IN ('RESOLVED','CLOSED'))::int AS critical,COALESCE(ROUND(AVG(EXTRACT(EPOCH FROM(updated_at-reported_at))/86400) FILTER(WHERE status IN ('RESOLVED','CLOSED'))),0)::int AS \"avgResolutionDays\" FROM issues").get()
      return send(res,200,{...overview,resolutionRate:overview.total?Math.round(overview.resolved*100/overview.total):0})
    }
    if(metric==='authority-performance'){
      requireUser(user);if(user.role!=='ADMIN')throw Object.assign(new Error('Administrator access required.'),{status:403})
      const rows=await db.prepare("SELECT u.id,u.name,u.department,COUNT(i.id)::int AS assigned,COUNT(i.id) FILTER(WHERE i.status IN ('RESOLVED','CLOSED'))::int AS completed FROM users u LEFT JOIN issues i ON i.assigned_authority=u.id WHERE u.role='AUTHORITY' GROUP BY u.id ORDER BY u.name").all()
      return send(res,200,rows.map((row)=>({id:row.id,name:row.name,department:row.department,assigned:row.assigned,completed:row.completed,pending:row.assigned-row.completed,resolutionRate:row.assigned?Math.round(row.completed*100/row.assigned):0})))
    }
    if(metric==='category')return send(res,200,await db.prepare('SELECT c.name,COUNT(i.id)::int AS value FROM categories c LEFT JOIN issues i ON i.category=c.id WHERE c.enabled=TRUE GROUP BY c.id ORDER BY c.sort_order').all())
    if(metric==='status')return send(res,200,(await db.prepare('SELECT status AS name,COUNT(*)::int AS value FROM issues GROUP BY status ORDER BY status').all()).map((row)=>({...row,name:row.name.replaceAll('_',' ')})))
    if(metric==='priority')return send(res,200,await db.prepare('SELECT priority AS name,COUNT(*)::int AS value FROM issues GROUP BY priority ORDER BY priority').all())
    if(metric==='city')return send(res,200,await db.prepare('SELECT city AS name,COUNT(*)::int AS value FROM issues GROUP BY city ORDER BY value DESC').all())
    if(metric==='monthly'){
      const result=await db.prepare("SELECT TO_CHAR(month,'YYYY-MM') AS key,TO_CHAR(month,'Mon') AS label,reported,resolved FROM (SELECT date_trunc('month',calendar.month) AS month,COUNT(i.id)::int AS reported,COUNT(i.id) FILTER(WHERE i.status IN ('RESOLVED','CLOSED') AND date_trunc('month',i.updated_at)=date_trunc('month',calendar.month))::int AS resolved FROM generate_series(date_trunc('month',NOW())-INTERVAL '5 months',date_trunc('month',NOW()),INTERVAL '1 month') calendar(month) LEFT JOIN issues i ON date_trunc('month',i.reported_at)=date_trunc('month',calendar.month) GROUP BY calendar.month) data ORDER BY month").all()
      return send(res,200,result.map(({key,label,reported,resolved})=>({month:label,reported,resolved})))
    }
    return send(res,404,{error:'Analytics view not found.'})
  }
  if (path === '/api/categories' && method === 'GET') return send(res,200,await db.prepare('SELECT id,name,icon,enabled,sort_order AS "order" FROM categories ORDER BY sort_order,name').all())
  if (path === '/api/categories' && method === 'POST') {
    requireUser(user);if(user.role!=='ADMIN')throw Object.assign(new Error('Administrator access required.'),{status:403})
    const body=await readBody(req);const name=validateText(body.name,'Category name',2,80);const icon=validateText(body.icon||'MoreHorizontal','Icon',2,80);const categoryId=id('category')
    const order=(await db.prepare('SELECT COALESCE(MAX(sort_order),-1)+1 AS next FROM categories').get()).next
    await db.prepare('INSERT INTO categories(id,name,icon,enabled,sort_order) VALUES(?,?,?,?,?)').run(categoryId,name,icon,true,order)
    await recordAudit('CATEGORY_CREATED',user.name,categoryId)
    return send(res,201,{id:categoryId,name,icon,enabled:true,order})
  }
  const categoryMatch=path.match(/^\/api\/categories\/([^/]+)$/)
  if(categoryMatch&&method==='PATCH'){
    requireUser(user);if(user.role!=='ADMIN')throw Object.assign(new Error('Administrator access required.'),{status:403})
    const categoryId=decodeURIComponent(categoryMatch[1]);const body=await readBody(req);const existing=await db.prepare('SELECT id,name,icon,enabled,sort_order AS "order" FROM categories WHERE id=?').get(categoryId)
    if(!existing)return send(res,404,{error:'Category not found.'})
    const name=body.name===undefined?existing.name:validateText(body.name,'Category name',2,80);const icon=body.icon===undefined?existing.icon:validateText(body.icon,'Icon',2,80);const enabled=body.enabled===undefined?existing.enabled:Boolean(body.enabled)
    await db.prepare('UPDATE categories SET name=?,icon=?,enabled=? WHERE id=?').run(name,icon,enabled,categoryId)
    await recordAudit('CATEGORY_UPDATED',user.name,categoryId)
    return send(res,200,{...existing,name,icon,enabled})
  }
  if(categoryMatch&&method==='DELETE'){
    requireUser(user);if(user.role!=='ADMIN')throw Object.assign(new Error('Administrator access required.'),{status:403})
    const categoryId=decodeURIComponent(categoryMatch[1]);await db.prepare('DELETE FROM categories WHERE id=?').run(categoryId);await recordAudit('CATEGORY_DELETED',user.name,categoryId);return send(res,200,{ok:true})
  }
  if(path==='/api/departments'&&method==='GET')return send(res,200,(await db.prepare('SELECT id,name,head,categories FROM departments ORDER BY name').all()).map((department)=>({...department,categories:decodeJson(department.categories)})))
  if(path==='/api/departments'&&method==='POST'){
    requireUser(user);if(user.role!=='ADMIN')throw Object.assign(new Error('Administrator access required.'),{status:403})
    const body=await readBody(req);const name=validateText(body.name,'Department name',2,120);const head=typeof body.head==='string'?body.head.trim().slice(0,100):'';const categories=Array.isArray(body.categories)?body.categories.filter((value)=>typeof value==='string'):[];const departmentId=id('dept')
    await db.prepare('INSERT INTO departments(id,name,head,categories) VALUES(?,?,?,?)').run(departmentId,name,head,JSON.stringify(categories));await recordAudit('DEPARTMENT_CREATED',user.name,departmentId)
    return send(res,201,{id:departmentId,name,head,categories})
  }
  const departmentMatch=path.match(/^\/api\/departments\/([^/]+)$/)
  if(departmentMatch&&method==='PATCH'){
    requireUser(user);if(user.role!=='ADMIN')throw Object.assign(new Error('Administrator access required.'),{status:403})
    const departmentId=decodeURIComponent(departmentMatch[1]);const current=await db.prepare('SELECT id,name,head,categories FROM departments WHERE id=?').get(departmentId);if(!current)return send(res,404,{error:'Department not found.'})
    const body=await readBody(req);const name=body.name===undefined?current.name:validateText(body.name,'Department name',2,120);const head=body.head===undefined?current.head:String(body.head).trim().slice(0,100);const categories=body.categories===undefined?decodeJson(current.categories):(Array.isArray(body.categories)?body.categories.filter((value)=>typeof value==='string'):[])
    await db.prepare('UPDATE departments SET name=?,head=?,categories=? WHERE id=?').run(name,head,JSON.stringify(categories),departmentId);await recordAudit('DEPARTMENT_UPDATED',user.name,departmentId)
    return send(res,200,{id:departmentId,name,head,categories})
  }
  if(departmentMatch&&method==='DELETE'){
    requireUser(user);if(user.role!=='ADMIN')throw Object.assign(new Error('Administrator access required.'),{status:403})
    const departmentId=decodeURIComponent(departmentMatch[1]);await db.prepare('DELETE FROM departments WHERE id=?').run(departmentId);await recordAudit('DEPARTMENT_DELETED',user.name,departmentId);return send(res,200,{ok:true})
  }
  if(path==='/api/audit'&&method==='GET'){
    requireUser(user);if(user.role!=='ADMIN')throw Object.assign(new Error('Administrator access required.'),{status:403})
    return send(res,200,await db.prepare('SELECT id,action,actor,entity,created_at AS date FROM audit_logs ORDER BY created_at DESC LIMIT 500').all())
  }
  if (path === '/api/users' && method === 'GET') { requireUser(user); if(user.role!=='ADMIN')throw Object.assign(new Error('Administrator access required.'),{status:403}); return send(res,200,await db.prepare('SELECT id,name,email,role,city,department,status,created_at AS "joinedAt" FROM users ORDER BY created_at DESC').all()) }
  const userMatch=path.match(/^\/api\/users\/([^/]+)$/)
  if (userMatch && method==='GET') { requireUser(user); const targetId=decodeURIComponent(userMatch[1]); if(user.role!=='ADMIN'&&user.id!==targetId)throw Object.assign(new Error('You can only view your own account.'),{status:403}); const target=await db.prepare('SELECT id,name,email,role,city,department,status,created_at AS "joinedAt" FROM users WHERE id=?').get(targetId); if(!target)return send(res,404,{error:'User not found.'}); return send(res,200,target) }
  if (userMatch && method==='PATCH') {
    requireUser(user); if(user.role!=='ADMIN')throw Object.assign(new Error('Administrator access required.'),{status:403})
    const targetId=decodeURIComponent(userMatch[1]);const body=await readBody(req);const allowed=['role','status','city','department'];const changes=Object.fromEntries(allowed.filter((key)=>body[key]!==undefined).map((key)=>[key==='department'?'department':key,key==='department'&&body[key]===null?null:body[key]]))
    if(changes.role&&!['CITIZEN','AUTHORITY','ADMIN'].includes(changes.role))throw Object.assign(new Error('Invalid role.'),{status:400})
    if(changes.status&&!['ACTIVE','SUSPENDED'].includes(changes.status))throw Object.assign(new Error('Invalid account status.'),{status:400})
    if(targetId===user.id&&((changes.role&&changes.role!=='ADMIN')||(changes.status&&changes.status!=='ACTIVE')))throw Object.assign(new Error('You cannot remove your own administrator access.'),{status:400})
    const sets=Object.entries(changes).map(([key])=>`${key}=?`);if(!sets.length)throw Object.assign(new Error('No changes provided.'),{status:400})
    await db.prepare(`UPDATE users SET ${sets.join(',')} WHERE id=?`).run(...Object.values(changes),targetId)
    await db.prepare('DELETE FROM sessions WHERE user_id=?').run(targetId)
    await recordAudit('USER_UPDATED',user.name,targetId)
    const updated=await db.prepare('SELECT id,name,email,role,city,department,status,created_at AS "joinedAt" FROM users WHERE id=?').get(targetId);if(!updated)return send(res,404,{error:'User not found.'});return send(res,200,updated)
  }
  return send(res,404,{error:'Endpoint not found.'})
}

const distRoot=resolve(root,'dist')
const contentTypes={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2'}
async function serveFrontend(req,res){
  if(!existsSync(resolve(distRoot,'index.html')))return send(res,503,{error:'Frontend build is missing. Run npm run build before starting the production server.'})
  let requestedPath
  try{requestedPath=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{return send(res,400,{error:'Invalid URL.'})}
  const candidate=resolve(distRoot,`.${requestedPath}`)
  const safePath=candidate.startsWith(`${distRoot}${sep}`)?candidate:resolve(distRoot,'index.html')
  const filePath=existsSync(safePath)?safePath:resolve(distRoot,'index.html')
  const body=readFileSync(filePath)
  const type=contentTypes[extname(filePath).toLowerCase()]||'application/octet-stream'
  res.writeHead(200,{'Content-Type':type,'X-Content-Type-Options':'nosniff','Cache-Control':filePath.includes(`${sep}assets${sep}`)?'public, max-age=31536000, immutable':'no-cache'})
  res.end(body)
}
const server = createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname
  const operation=req.method==='GET'&&!pathname.startsWith('/api')?serveFrontend(req,res):handle(req,res)
  operation.catch((error)=>{
    if (error.code==='23505') return send(res,409,{error:'That action has already been recorded.'})
    console.error(error)
    send(res,error.status||500,{error:error.status?error.message:'Server error. Please try again.'})
  })
})
const port=Number(process.env.API_PORT||8080)
const host=process.env.API_HOST||'0.0.0.0'
server.listen(port,host,()=>console.log(`CivicFix API connected to PostgreSQL and listening on http://${host}:${port}`))
server.on('close',()=>pool.end())
