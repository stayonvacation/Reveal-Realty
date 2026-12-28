import { P } from './photos'
export type Approval = 'Pending' | 'Approved' | 'Rejected'
export type Property = {
  id: number; title: string; city: string; locality: string; type: string; deal: 'Buy' | 'Rent'; price: number; area: number
  beds: number; baths: number; furnished: string; status: string; amenities: string[]; verified: boolean; rating: number
  owner: string; approval: Approval; description: string; images: { src: string; label: string }[]
}
export const cities: Record<string, { locality: string; lat: number; lng: number }> = {
  Nashik: { locality: 'Gangapur Road', lat: 20.011, lng: 73.755 }, Mumbai: { locality: 'Powai', lat: 19.119, lng: 72.905 },
  Pune: { locality: 'Baner', lat: 18.559, lng: 73.787 }, Thane: { locality: 'Ghodbunder Road', lat: 19.258, lng: 72.967 },
  Nagpur: { locality: 'Wardha Road', lat: 21.079, lng: 79.061 }
}
export const types = ['Villa', 'Apartment', 'Penthouse', 'Plot', 'Office', 'Shop']
export const amenityList = ['Parking', 'Security', 'Lift', 'Swimming Pool', 'Gym', 'Garden', 'Clubhouse', 'Power Backup']
export const residential = (t: string) => ['Villa', 'Apartment', 'Penthouse'].includes(t)

const rows = `Azure Residences A|Skyline Heights A|Grand Courtyard V|Horizon Villas V|Urban Nest A|Silver Oak Estate V|Cedar Point L|Lakeview Terraces A|Amber Square S|Meridian House V|Palm Meadows V|Vista Crest H|Orchid Enclave A|Stonebridge V|Harbour Line O|Willow Park L|Sunstone Arcade S|The Banyan V|Summit One H|Riverside Walk A|Ivory Gardens V|Copper Gate A|The Pinnacle H|Green Acres L|Northstar Plaza O|Magnolia Court A|Cloudline A|Heritage Row V|Solitaire Hub O|Maple Crown V`.split('|')
const code: Record<string, string> = { V: 'Villa', A: 'Apartment', H: 'Penthouse', L: 'Plot', O: 'Office', S: 'Shop' }

const used: Record<string, number> = {}
const take = (k: keyof typeof P) => { const i = used[k] ?? 0; used[k] = i + 1; return P[k][i] }
export function photosFor(type: string) {
  const out: { src: string; label: string }[] = []
  const add = (k: keyof typeof P, label: string) => { const src = take(k); if (src) out.push({ src, label }) }
  if (type === 'Villa') { add('villa', 'Exterior'); add('living', 'Living room'); add('kitchen', 'Kitchen'); add('bedroom', 'Bedroom'); add('outdoor', 'Outdoor space') }
  else if (residential(type)) { add('tower', 'Exterior'); add('living', 'Living room'); add('kitchen', 'Kitchen'); add('bedroom', 'Bedroom') }
  else if (type === 'Plot') { add('plot', 'Site'); add('plotMore', 'Surroundings') }
  else if (type === 'Shop') { add('shop', 'Retail floor'); add('shopIn', 'Interior') }
  else { add('office', 'Exterior'); add('officeIn', 'Workspace'); add('officeMore', 'Meeting area') }
  return out
}

export const seed: Property[] = rows.map((row, i) => {
  const title = row.slice(0, -2); const type = code[row.slice(-1)]; const city = Object.keys(cities)[i % 5]
  const deal = i % 4 === 2 && type !== 'Plot' ? 'Rent' as const : 'Buy' as const
  const beds = type === 'Villa' ? 3 + (i % 3) : type === 'Penthouse' ? 4 : type === 'Apartment' ? 1 + (i % 3) + 1 : 0
  const base: Record<string, number> = { Villa: 24000000, Apartment: 6500000, Penthouse: 38000000, Plot: 3500000, Office: 12000000, Shop: 5500000 }
  const sale = base[type] + (i % 7) * Math.round(base[type] / 10)
  const area = ({ Villa: 2800, Apartment: 780, Penthouse: 3400, Plot: 1800, Office: 1400, Shop: 450 } as Record<string, number>)[type] + (i % 6) * 140
  const allowed = type === 'Plot' ? ['Security'] : residential(type) ? amenityList : ['Parking', 'Security', 'Lift', 'Power Backup']
  const extras = allowed.filter((a, k) => k > 1 && a !== 'Swimming Pool' && (i + k) % 3 !== 0).slice(0, 4)
  const pool = type === 'Villa' || type === 'Penthouse' || (type === 'Apartment' && i % 4 === 0)
  const amenities = [...new Set([...allowed.slice(0, 2), ...extras, ...(pool ? ['Swimming Pool'] : []), ...(type === 'Villa' ? ['Garden'] : [])])]
  return {
    id: i + 1, title, type, city, locality: cities[city].locality, deal, price: deal === 'Rent' ? Math.round(sale * 0.0028 / 500) * 500 : sale, area, beds,
    baths: beds ? Math.max(2, beds - (i % 2)) : type === 'Plot' ? 0 : 1, furnished: type === 'Plot' ? 'Unfurnished' : ['Furnished', 'Semi-furnished', 'Unfurnished'][i % 3],
    status: ['Ongoing', 'Upcoming', 'Completed'][i % 3], amenities, verified: i % 4 !== 3, rating: +(4.5 + ((i * 3) % 6) / 10).toFixed(1),
    owner: i < 8 ? 'owner@demo.in' : 'partner@demo.in', approval: 'Approved' as const,
    description: type === 'Plot' ? `An open plot near ${cities[city].locality}, ${city}, with road access and room to build to your own design.`
      : `${title} is ${/^[AEIOU]/.test(type) ? 'an' : 'a'} ${type.toLowerCase()} in ${cities[city].locality}, ${city}, planned around daylight, generous proportions and easy everyday living.`,
    images: photosFor(type)
  }
})

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
export const short = (n: number) => n >= 1e7 ? `₹${+(n / 1e7).toFixed(2)} Cr` : n >= 1e5 ? `₹${+(n / 1e5).toFixed(2)} L` : inr(n)
export const pages = ['Home', 'About Reveal Realty', 'Our Story', 'Vision, Mission and Values', 'Why Choose Reveal Realty', 'Our Services', 'Residential Services', 'Commercial Services', 'Retail Property Services', 'Land and Property Advisory', 'Marketing and Consulting', 'NRI Property Services', 'Our Clients', 'Developer and Builder Partnerships', 'Client Showcase', 'Ongoing Projects', 'Upcoming Projects', 'Completed Projects', 'Success Stories', 'Property Showcase', 'Real Estate Magazine', 'Real Estate Newsletter', 'Newsroom and Media', 'Real Estate Blog', 'Careers', 'Contact Us', 'FAQs', 'Privacy Policy', 'Terms and Conditions', 'Disclaimer', 'Sitemap', 'Buy Property', 'Rent Property', 'Sell Property', 'Residential Properties', 'Commercial Properties', 'Luxury Properties', 'Property Locations', 'Our Team', 'Property Investment Advisory', 'Property Valuation', 'Property Management Assistance', 'Customer Testimonials', 'Events and Channel Partner Meets', 'Schedule a Consultation', 'Customer Support']
export const path = (p: string) => p === 'Home' ? '/' : '/' + p.toLowerCase().replace(/[^a-z]+/g, '-')
export const sections = ['Real Estate Blog', 'Newsroom and Media', 'Success Stories', 'Client Showcase', 'Careers', 'Real Estate Magazine']
