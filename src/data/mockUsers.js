import { ROLES } from '../constants'

const citizenNames = [
  'Aarav Sharma', 'Priya Patel', 'Rohan Gupta', 'Ananya Singh', 'Vikram Mehta',
  'Sneha Reddy', 'Karan Malhotra', 'Isha Verma', 'Aditya Joshi', 'Neha Kapoor',
  'Arjun Nair', 'Divya Iyer',
]

const cities = ['Bareilly', 'Lucknow', 'Delhi', 'Noida', 'Kanpur', 'Gorakhpur', 'Varanasi', 'Prayagraj', 'Agra']

function avatarFor(seed) {
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`
}

export const mockUsers = [
  {
    id: 'user-citizen-demo',
    name: 'Aarav Sharma',
    email: 'citizen@civicfix.demo',
    password: 'password123',
    role: ROLES.CITIZEN,
    city: 'Bareilly',
    bio: 'Software engineer who cares about clean streets and working streetlights.',
    avatar: avatarFor('Aarav Sharma'),
    status: 'ACTIVE',
    joinedAt: '2025-01-14T09:00:00.000Z',
    impactScore: 320,
    badges: ['first-report', 'problem-spotter'],
  },
  {
    id: 'user-authority-demo',
    name: 'Sunita Yadav',
    email: 'authority@civicfix.demo',
    password: 'password123',
    role: ROLES.AUTHORITY,
    department: 'dept-electrical',
    city: 'Bareilly',
    bio: 'Municipal electrical officer, Bareilly Nagar Nigam.',
    avatar: avatarFor('Sunita Yadav'),
    status: 'ACTIVE',
    joinedAt: '2024-11-02T09:00:00.000Z',
  },
  {
    id: 'user-admin-demo',
    name: 'Meera Krishnan',
    email: 'admin@civicfix.demo',
    password: 'password123',
    role: ROLES.ADMIN,
    city: 'Delhi',
    bio: 'CivicFix platform administrator.',
    avatar: avatarFor('Meera Krishnan'),
    status: 'ACTIVE',
    joinedAt: '2024-06-01T09:00:00.000Z',
  },
  ...citizenNames.map((name, i) => ({
    id: `user-citizen-${i + 1}`,
    name,
    email: `${name.toLowerCase().replace(' ', '.')}@mail.civicfix.demo`,
    password: 'password123',
    role: ROLES.CITIZEN,
    city: cities[i % cities.length],
    bio: '',
    avatar: avatarFor(name),
    status: i === 5 ? 'SUSPENDED' : 'ACTIVE',
    joinedAt: new Date(Date.now() - (i + 5) * 20 * 86400000).toISOString(),
    impactScore: Math.floor(Math.random() * 500),
    badges: i % 3 === 0 ? ['first-report'] : [],
  })),
]

const authorityNames = ['Sunita Yadav', 'Ramesh Chandra', 'Anil Kumar Singh', 'Priya Mishra', 'Vikram Tiwari']
const authorityDepts = ['dept-electrical', 'dept-roads', 'dept-sanitation', 'dept-water', 'dept-drainage']

export const mockAuthorities = authorityNames.map((name, i) => ({
  id: i === 0 ? 'user-authority-demo' : `user-authority-${i + 1}`,
  name,
  email: i === 0 ? 'authority@civicfix.demo' : `${name.toLowerCase().replace(/\s+/g, '.')}@dept.civicfix.demo`,
  password: 'password123',
  role: ROLES.AUTHORITY,
  department: authorityDepts[i],
  city: cities[i % cities.length],
  avatar: avatarFor(name),
  status: 'ACTIVE',
  joinedAt: new Date(Date.now() - (i + 10) * 30 * 86400000).toISOString(),
}))
