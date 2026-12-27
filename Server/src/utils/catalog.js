import { roadmaps } from './defaultTracks.js'
import CareerRoadmap from '../models/CareerRoadmap.js'

export async function loadTracks() {
  const rows = await CareerRoadmap.find().sort({ order: 1, name: 1 }).lean()
  return rows.length ? rows : roadmaps
}

export function guides(tracks) {
  const entries = new Map()
  for (const track of tracks) {
    for (const stage of track.stages) {
      for (const node of stage.skills) {
        if (!node.url?.startsWith('https://')) continue
        const skill = node.name.toLowerCase()
        if (!entries.has(skill)) entries.set(skill, {
          skill, title: node.name + ' study guide', url: node.url,
          provider: new URL(node.url).hostname, estimatedHours: node.hours
        })
      }
    }
  }
  return [...entries.values()]
}
