import { profile } from './profile.js';

// Shown until you save your own content from the dashboard
export const defaults = {
  about: profile.about.join('\n\n'),
  experience: profile.experience,
  education: profile.education,
  skills: Object.entries(profile.skills).map(([group, list]) => ({ group, items: list.join(', ') })),
};