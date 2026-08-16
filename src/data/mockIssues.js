import { CATEGORIES, CITIES, ISSUE_STATUS, PRIORITY } from '../constants'
import { jitterCoord, generateReportId } from '../utils/helpers'

const titleTemplates = {
  pothole: ['Large Pothole on {road}', 'Deep Pothole Near {landmark}', 'Multiple Potholes on {road}'],
  'road-damage': ['Cracked Road Surface on {road}', 'Road Caving In Near {landmark}', 'Damaged Road Divider on {road}'],
  streetlight: ['Streetlight Not Working on {road}', 'Broken Streetlight Pole Near {landmark}', 'Flickering Streetlights on {road}'],
  garbage: ['Garbage Pile Not Collected Near {landmark}', 'Overflowing Bin on {road}', 'Uncollected Waste on {road}'],
  'water-leak': ['Water Pipeline Leakage on {road}', 'Major Water Leak Near {landmark}', 'Broken Water Main on {road}'],
  drainage: ['Blocked Drain Near {landmark}', 'Drainage Overflow on {road}', 'Stagnant Water on {road}'],
  manhole: ['Open Manhole Near {landmark}', 'Missing Manhole Cover on {road}', 'Dangerous Open Manhole on {road}'],
  'traffic-signal': ['Traffic Signal Not Working at {landmark}', 'Damaged Traffic Light on {road}', 'Signal Malfunction Near {landmark}'],
  toilet: ['Public Toilet Unusable Near {landmark}', 'Damaged Public Toilet on {road}', 'Public Toilet Needs Cleaning Near {landmark}'],
  dumping: ['Illegal Dumping Near {landmark}', 'Construction Waste Dumped on {road}', 'Illegal Waste Dump Near {landmark}'],
  footpath: ['Broken Footpath on {road}', 'Damaged Pavement Near {landmark}', 'Footpath Blocked on {road}'],
  other: ['Civic Issue Reported Near {landmark}', 'Infrastructure Problem on {road}', 'Public Nuisance Near {landmark}'],
}

const descriptionTemplates = {
  pothole: 'A significant pothole has formed on the road surface, posing a risk to two-wheelers and vehicles, especially at night. It has been widening after recent rains and needs urgent repair before it causes an accident.',
  'road-damage': 'The road surface has developed serious cracks and depressions, making the stretch difficult to drive on. Vehicles are forced to swerve into the opposite lane, creating a safety hazard for commuters.',
  streetlight: 'The streetlight in this area has not been working for several days, leaving the stretch completely dark after sunset. This raises safety concerns for pedestrians and increases the risk of accidents and theft.',
  garbage: 'Garbage has been piling up here for over a week without collection. The smell and presence of stray animals is creating an unhygienic environment for nearby residents and shopkeepers.',
  'water-leak': 'A water pipeline is leaking continuously, wasting a large amount of potable water and creating waterlogging on the road. Immediate repair is required to prevent further water loss and road damage.',
  drainage: 'The drainage system in this area is blocked, causing water to stagnate on the road even in light rain. This has become a breeding ground for mosquitoes and is affecting nearby shops and homes.',
  manhole: 'An open manhole without a cover has been reported at this location. This is extremely dangerous, especially at night, and poses a serious risk of injury to pedestrians and vehicles.',
  'traffic-signal': 'The traffic signal at this intersection has stopped working, leading to confusion and near-miss accidents during peak hours. Manual traffic regulation is currently insufficient.',
  toilet: 'The public toilet facility here is in poor condition with broken fixtures and no water supply. It urgently needs cleaning, repair, and regular maintenance for public use.',
  dumping: 'Construction debris and household waste are being illegally dumped at this spot regularly, blocking pedestrian movement and creating an eyesore and health hazard for the neighborhood.',
  footpath: 'The footpath here is broken with exposed tiles and uneven surfaces, making it unsafe for pedestrians, especially elderly people and children walking to nearby schools.',
  other: 'Residents have raised a civic infrastructure concern at this location that requires attention from the concerned municipal department.',
}

const roads = ['University Road', 'MG Road', 'Station Road', 'Civil Lines', 'Ring Road', 'Gandhi Nagar Main Road',
  'Sadar Bazar Road', 'Delhi Road', 'Model Town Road', 'Cantt Road', 'Rajendra Nagar Road', 'Bypass Road']
const landmarks = ['City Hospital', 'Railway Station', 'Bus Stand', 'District Court', 'Municipal Park',
  'Central Market', 'Government College', 'Water Tank Chowk', 'Old Bus Depot', 'Ram Lila Ground']

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }

const IMAGE_POOL = {
  pothole: ['https://images.unsplash.com/photo-1591123720164-fb6db6a2f5f2?w=800&q=80', 'https://images.unsplash.com/photo-1621274790572-7c32596bc67f?w=800&q=80'],
  'road-damage': ['https://images.unsplash.com/photo-1621274790572-7c32596bc67f?w=800&q=80'],
  streetlight: ['https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&q=80'],
  garbage: ['https://images.unsplash.com/photo-1605600659873-d808a13e4d2a?w=800&q=80', 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&q=80'],
  'water-leak': ['https://images.unsplash.com/photo-1573511860302-28c524319d2a?w=800&q=80'],
  drainage: ['https://images.unsplash.com/photo-1626016570000-f2b7f6a29390?w=800&q=80'],
  manhole: ['https://images.unsplash.com/photo-1516156008625-3a9d6067fab5?w=800&q=80'],
  'traffic-signal': ['https://images.unsplash.com/photo-1516571748831-5d81767b788d?w=800&q=80'],
  toilet: ['https://images.unsplash.com/photo-1584622781867-1c5e6c1e2e5f?w=800&q=80'],
  dumping: ['https://images.unsplash.com/photo-1621451537084-482c73073a0f?w=800&q=80'],
  footpath: ['https://images.unsplash.com/photo-1590274853856-f22d5ee3d228?w=800&q=80'],
  other: ['https://images.unsplash.com/photo-1573164574230-db1d5e960238?w=800&q=80'],
}

const STATUS_WEIGHTS = [
  [ISSUE_STATUS.PENDING, 6], [ISSUE_STATUS.VERIFIED, 4], [ISSUE_STATUS.ASSIGNED, 4],
  [ISSUE_STATUS.IN_PROGRESS, 6], [ISSUE_STATUS.RESOLVED, 8], [ISSUE_STATUS.CLOSED, 3],
  [ISSUE_STATUS.REOPENED, 1], [ISSUE_STATUS.REJECTED, 1],
]
function weightedStatus() {
  const total = STATUS_WEIGHTS.reduce((s, [, w]) => s + w, 0)
  let r = Math.random() * total
  for (const [status, w] of STATUS_WEIGHTS) {
    if (r < w) return status
    r -= w
  }
  return ISSUE_STATUS.PENDING
}

function buildHistory(status, createdAt) {
  const order = [ISSUE_STATUS.PENDING, ISSUE_STATUS.VERIFIED, ISSUE_STATUS.ASSIGNED, ISSUE_STATUS.IN_PROGRESS, ISSUE_STATUS.RESOLVED, ISSUE_STATUS.CLOSED]
  let idx = order.indexOf(status)
  if (idx === -1) idx = status === ISSUE_STATUS.REOPENED ? 3 : 0
  const steps = order.slice(0, idx + 1)
  const history = []
  let t = new Date(createdAt).getTime()
  const descByStatus = {
    PENDING: 'Report submitted and awaiting verification.',
    VERIFIED: 'Report verified by CivicFix moderation team.',
    ASSIGNED: 'Issue assigned to the concerned department.',
    IN_PROGRESS: 'Field team has started working on the issue.',
    RESOLVED: 'Issue has been resolved by the department.',
    CLOSED: 'Issue closed after citizen confirmation.',
  }
  steps.forEach((s, i) => {
    t += randInt(3, 48) * 3600000
    history.push({ status: s, date: new Date(Math.min(t, Date.now())).toISOString(), description: descByStatus[s] })
  })
  if (status === ISSUE_STATUS.REJECTED) {
    history.push({ status: ISSUE_STATUS.REJECTED, date: new Date(new Date(createdAt).getTime() + 86400000 * 2).toISOString(), description: 'Report rejected — duplicate or insufficient information.' })
  }
  if (status === ISSUE_STATUS.REOPENED) {
    history.push({ status: ISSUE_STATUS.REOPENED, date: new Date().toISOString(), description: 'Citizen reopened the issue — problem persists.' })
  }
  return history
}

function generateIssue(i) {
  const category = CATEGORIES[i % CATEGORIES.length].id
  const city = pick(CITIES)
  const road = pick(roads)
  const landmark = pick(landmarks)
  const title = pick(titleTemplates[category]).replace('{road}', road).replace('{landmark}', landmark)
  const description = descriptionTemplates[category]
  const status = weightedStatus()
  const createdAt = new Date(Date.now() - randInt(1, 90) * 86400000).toISOString()
  const upvotes = randInt(0, 120)
  const { lat, lng } = jitterCoord(city.lat, city.lng, 6)
  const severity = pick(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
  const priority = pick([PRIORITY.LOW, PRIORITY.MEDIUM, PRIORITY.HIGH, PRIORITY.CRITICAL])
  const images = IMAGE_POOL[category] || IMAGE_POOL.other
  const reporterIdx = randInt(1, 12)

  return {
    id: generateReportId(i),
    title,
    description,
    category,
    priority,
    severity,
    status,
    images,
    latitude: lat,
    longitude: lng,
    address: `Near ${landmark}, ${road}`,
    city: city.name,
    state: city.state,
    reportedBy: `user-citizen-${reporterIdx}`,
    reportedByName: null,
    reportedAt: createdAt,
    updatedAt: new Date(Date.now() - randInt(0, 5) * 86400000).toISOString(),
    upvotes,
    commentCount: randInt(0, 20),
    followers: randInt(1, 40),
    assignedAuthority: [ISSUE_STATUS.ASSIGNED, ISSUE_STATUS.IN_PROGRESS, ISSUE_STATUS.RESOLVED, ISSUE_STATUS.CLOSED].includes(status)
      ? pick(['user-authority-demo', 'user-authority-2', 'user-authority-3', 'user-authority-4', 'user-authority-5'])
      : null,
    department: pick(['dept-roads', 'dept-electrical', 'dept-sanitation', 'dept-water', 'dept-drainage']),
    history: buildHistory(status, createdAt),
  }
}

export function generateMockIssues(count = 58) {
  const issues = []
  for (let i = 1; i <= count; i++) issues.push(generateIssue(i))
  return issues
}

export const mockIssues = generateMockIssues(58)
